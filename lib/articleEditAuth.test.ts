import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import * as bearer from "./pipelineBearer";

const secret = "test-only-" + "x".repeat(40);
const saved = process.env.PIPELINE_SECRET;
const source = fs.readFileSync(
  path.join(__dirname, "../pages/api/articles/edit.ts"),
  "utf8"
);
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

const body = {
  slug: "existing-article",
  title: "Updated headline",
  content: "<p>Updated article content.</p>",
  mediaUrl: "https://example.com/image.jpg",
  mediaType: "image",
  mediaItems: [],
  customAuthor: "Dalimss News Desk",
  category: "Technology",
  metaTitle: "Updated headline",
  metaDescription: "An updated editorial summary that is long enough to pass validation.",
  imageAltText: "Existing image",
  imageCaption: "Existing caption",
  reportingBasis: "App Store listing screenshot shared by the publisher.",
  language: "en",
};

type Options = {
  authorization?: string;
  session?: any;
  configuredSecret?: string | null;
  method?: string;
  body?: any;
  missing?: boolean;
};

async function run(options: Options) {
  if (options.configuredSecret === null) delete process.env.PIPELINE_SECRET;
  else process.env.PIPELINE_SECRET = options.configuredSecret ?? secret;

  let sessionCalls = 0;
  let updates = 0;
  let updatedData: any;
  const article = {
    authorId: "owner",
    slug: "existing-article",
    category: "Technology",
    customAuthor: "Dalimss News Desk",
    language: "en",
    title: "Old headline",
    content: "<p>Old content.</p>",
    mediaUrl: body.mediaUrl,
    mediaType: "image",
    mediaItems: [],
  };
  const modules: Record<string, any> = {
    "@/lib/readTime": { readTimeMinutes: () => 1 },
    "next-auth": {
      getServerSession: async () => {
        sessionCalls++;
        return options.session ?? null;
      },
    },
    "../auth/[...nextauth]": { authOptions: {} },
    "@/lib/pipelineBearer": bearer,
    "../../../lib/prisma": {
      article: {
        findUnique: async () => (options.missing ? null : article),
        update: async ({ data }: any) => {
          updates++;
          updatedData = data;
          return { ...article, ...data };
        },
      },
    },
    "@/lib/indexnow": { indexNowUrlsForArticle: () => [], notifyIndexNow: () => {} },
    "@/lib/revalidate": { revalidateArticlePaths: async () => {} },
    "@/lib/articleSlugs": { createUniqueArticleSlug: async (s: string) => s },
    "@/lib/articleSources": { normalizeArticleSources: (s: any) => s || [] },
    "@/lib/guestAuthor": { guestAuthorWriteData: () => ({}) },
    "@/lib/seo": {
      canonicalAuthorName: (s: string) => s,
      stripForMeta: (s: string) => s,
    },
    "@/lib/featuredImage": {
      FeaturedImageError: class extends Error {},
      leadMediaUnchanged: () => true,
      normalizeLeadMedia: async () => { throw new Error("Unexpected media change"); },
    },
    "@prisma/client": { Prisma: {} },
  };
  const mod: any = { exports: {} };
  vm.runInNewContext(compiled, {
    module: mod,
    exports: mod.exports,
    require: (name: string) => {
      if (!(name in modules)) throw new Error("Unexpected import: " + name);
      if (name === "../../../lib/prisma") return { __esModule: true, default: modules[name] };
      return modules[name];
    },
    console,
  });
  let status = 0;
  let response: any;
  const res: any = {
    status(code: number) { status = code; return res; },
    json(value: any) { response = value; return res; },
  };
  await mod.exports.default(
    {
      method: options.method ?? "PUT",
      headers: options.authorization === undefined ? {} : { authorization: options.authorization },
      body: options.body ?? body,
    },
    res
  );
  return { status, response, updates, updatedData, sessionCalls };
}

async function main() {
  const auth = "Bearer " + secret;

  const allowed = await run({ authorization: auth });
  assert.equal(allowed.status, 200);
  assert.equal(allowed.updates, 1);
  assert.equal(allowed.sessionCalls, 0);
  assert.equal(allowed.updatedData.title, body.title);
  assert.equal(allowed.updatedData.slug, undefined);
  assert.equal(allowed.updatedData.customAuthor, body.customAuthor);
  assert.equal(allowed.updatedData.mediaUrl, body.mediaUrl);

  for (const options of [
    {},
    { authorization: "Bearer wrong" },
    { authorization: secret },
    { authorization: "Basic " + secret },
    { authorization: auth, configuredSecret: null },
    { authorization: auth, configuredSecret: "" },
    { authorization: "Bearer short", configuredSecret: "short" },
  ]) {
    const denied = await run(options);
    assert.equal(denied.status, 401);
    assert.equal(denied.updates, 0);
  }

  const owner = await run({ session: { user: { id: "owner", role: "author" } } });
  assert.equal(owner.status, 200);
  assert.equal(owner.updates, 1);

  const admin = await run({ session: { user: { id: "admin", role: "admin" } } });
  assert.equal(admin.status, 200);

  for (const authorization of [undefined, "Bearer wrong"]) {
    const other = await run({
      authorization,
      session: { user: { id: "other", role: "author" } },
    });
    assert.equal(other.status, 403);
    assert.equal(other.updates, 0);
  }

  const fallback = await run({
    authorization: "Bearer wrong",
    session: { user: { id: "owner", role: "author" } },
  });
  assert.equal(fallback.status, 200);

  const invalid = await run({ authorization: auth, body: { slug: body.slug } });
  assert.equal(invalid.status, 400);
  assert.equal(invalid.updates, 0);

  const missing = await run({ authorization: auth, missing: true });
  assert.equal(missing.status, 404);
  assert.equal(missing.updates, 0);

  const method = await run({ authorization: auth, method: "POST" });
  assert.equal(method.status, 405);
  assert.equal(method.updates, 0);
}

main()
  .then(() => console.log("article edit auth tests passed"))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    if (saved === undefined) delete process.env.PIPELINE_SECRET;
    else process.env.PIPELINE_SECRET = saved;
  });
