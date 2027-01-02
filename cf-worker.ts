// Wraps the OpenNext worker so an unpaginated GET /api/articles can stream.
// OpenNext buffers Pages API responses, and the full article list is about 70 MB,
// which exceeds the Worker memory limit (1101/1102). This path pages the database
// and streams the same JSON array the Next handler would return.
import nextWorker from "./.open-next/worker.js";
import { neon } from "@neondatabase/serverless";
import { excludedListingSlugs } from "./lib/listingExclusions";
import { categoryValueWhere, getCategoryBySlug, getCategoryByDbValue } from "./lib/categories";

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from "./.open-next/worker.js";

const PAGE_SIZE = 300;

function queryValue(params: URLSearchParams, name: string): string | undefined {
  const values = params.getAll(name);
  if (values.length === 0) return undefined;
  return values.join(",");
}

function isUnpaginatedArticlesGet(request: Request, url: URL): boolean {
  if (request.method !== "GET") return false;
  if (url.pathname !== "/api/articles") return false;
  const limit = queryValue(url.searchParams, "limit");
  const limitInt = parseInt(limit as string);
  return !limitInt;
}

function likePattern(value: string): string {
  return "%" + value.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_") + "%";
}

function placeholder(n: number): string {
  return "$" + n;
}

function buildWhere(url: URL): { sql: string; params: unknown[] } {
  const clauses = [`language <> 'hi'`];
  const params: unknown[] = [];
  const excluded = excludedListingSlugs();
  if (excluded.length) {
    params.push(excluded);
    clauses.push("slug <> ALL(" + placeholder(params.length) + "::text[])");
  }

  const category = queryValue(url.searchParams, "category");
  const search = queryValue(url.searchParams, "search");

  if (category && !search) {
    const matched = getCategoryBySlug(String(category)) || getCategoryByDbValue(String(category));
    if (matched) {
      const parts: string[] = [];
      for (const { category: condition } of categoryValueWhere(matched.dbValues)) {
        const value = condition.equals ?? condition.contains ?? condition.startsWith ?? condition.endsWith ?? "";
        const wrapped = likePattern(value);
        const escaped = wrapped.slice(1, -1);
        const pattern = condition.equals !== undefined
          ? escaped
          : (condition.startsWith !== undefined ? "" : "%") + escaped + (condition.endsWith !== undefined ? "" : "%");
        params.push(pattern);
        parts.push("category ILIKE $" + params.length + " ESCAPE '\\'");
      }
      clauses.push("(" + parts.join(" OR ") + ")");
    } else {
      params.push(likePattern(String(category)));
      clauses.push(`category ILIKE $${params.length} ESCAPE '\\'`);
    }
  } else if (category && search) {
    const matched = getCategoryBySlug(String(category)) || getCategoryByDbValue(String(category));
    if (!matched) {
      params.push(likePattern(String(category)));
      clauses.push(`category ILIKE $${params.length} ESCAPE '\\'`);
    }
  }

  if (search) {
    params.push(likePattern(String(search)));
    const p = "$" + params.length;
    clauses.push(`(
      title ILIKE ${p} ESCAPE '\\'
      OR content ILIKE ${p} ESCAPE '\\'
      OR "focusKeyword" ILIKE ${p} ESCAPE '\\'
      OR "metaTitle" ILIKE ${p} ESCAPE '\\'
      OR "metaDescription" ILIKE ${p} ESCAPE '\\'
      OR category ILIKE ${p} ESCAPE '\\'
      OR "customAuthor" ILIKE ${p} ESCAPE '\\'
      OR EXISTS (
        SELECT 1 FROM "User" u
        WHERE u.id = "Article"."authorId"
          AND u.name ILIKE ${p} ESCAPE '\\'
      )
    )`);
  }

  return { sql: clauses.join(" AND "), params };
}

const JSON_OBJECT = `json_build_object(
  'id', id,
  'slug', slug,
  'title', title,
  'content', content,
  'mediaUrl', "mediaUrl",
  'mediaType', "mediaType",
  'mediaItems', "mediaItems",
  'readTimeInMinutes', "readTimeInMinutes",
  'category', category,
  'sourceUrl', "sourceUrl",
  'sourceUrls', "sourceUrls",
  'reportingBasis', "reportingBasis",
  'language', language,
  'customAuthor', "customAuthor",
  'authorType', "authorType",
  'authorJobTitle', "authorJobTitle",
  'authorOrganization', "authorOrganization",
  'createdAt', to_char("createdAt", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
  'updatedAt', to_char("updatedAt", 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
  'authorId', "authorId",
  'metaTitle', "metaTitle",
  'metaDescription', "metaDescription",
  'focusKeyword', "focusKeyword",
  'tags', tags,
  'imageAltText', "imageAltText",
  'imageCaption', "imageCaption",
  'imageWidth', "imageWidth",
  'imageHeight', "imageHeight"
)`;

type Row = { item: unknown; created_at: string; id: number };

async function fetchPage(
  sql: ReturnType<typeof neon>,
  whereSql: string,
  whereParams: unknown[],
  cursor: { createdAt: string; id: number } | null
): Promise<Row[]> {
  const params = [...whereParams];
  let cursorSql = "";
  if (cursor) {
    params.push(cursor.createdAt);
    const ts = "$" + params.length;
    params.push(cursor.id);
    const id = "$" + params.length;
    cursorSql = " AND (\"createdAt\", id) < (" + ts + "::timestamp, " + id + "::int)";
  }
  params.push(PAGE_SIZE);
  const limitParam = "$" + params.length;
  const text = `
    SELECT ${JSON_OBJECT} AS item,
           "createdAt"::text AS created_at,
           id
    FROM "Article"
    WHERE ${whereSql}${cursorSql}
    ORDER BY "createdAt" DESC, id DESC
    LIMIT ${limitParam}
  `;
  const rows = (await sql.query(text, params)) as Row[];
  return rows;
}

function itemJson(item: unknown): string {
  const value = typeof item === "string" ? JSON.parse(item) : item;
  return JSON.stringify(value);
}

async function streamArticles(env: { DATABASE_URL?: string }, ctx: any, url: URL): Promise<Response> {
  const connection = env.DATABASE_URL || "";
  if (!connection) {
    return new Response("Database is not configured", { status: 500 });
  }
  const sql = neon(connection);
  const where = buildWhere(url);
  let first: Row[];
  try {
    first = await fetchPage(sql, where.sql, where.params, null);
  } catch (err) {
    console.error("articles stream query failed", err instanceof Error ? err.message : "error");
    return new Response(JSON.stringify({ error: "Failed to fetch articles" }), {
      status: 500,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }

  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();

  const pump = (async () => {
    try {
      await writer.write(encoder.encode("["));
      let page = first;
      let firstItem = true;
      while (page.length) {
        let chunk = "";
        for (const row of page) {
          chunk += (firstItem ? "" : ",") + itemJson(row.item);
          firstItem = false;
        }
        await writer.write(encoder.encode(chunk));
        if (page.length < PAGE_SIZE) break;
        const last = page[page.length - 1];
        page = await fetchPage(sql, where.sql, where.params, {
          createdAt: last.created_at,
          id: last.id,
        });
      }
      await writer.write(encoder.encode("]"));
      await writer.close();
    } catch (err) {
      console.error("articles stream failed", err instanceof Error ? err.message : "error");
      await writer.abort(err);
    }
  })();

  // Keep the isolate alive until the stream finishes.
  ctx.waitUntil(pump);
  return new Response(readable, {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}

export default {
  async fetch(request: Request, env: { DATABASE_URL?: string }, ctx: any) {
    const url = new URL(request.url);
    // OpenNext leaves the Next redirect destination "https://dalimss.news/:path*"
    // unsubstituted when the www path is "/", so the homepage lands on a literal
    // "/:path*". Handle the www to apex redirect here and keep path and query.
    if (url.hostname === "www.dalimss.news") {
      const dest = "https://dalimss.news" + url.pathname + url.search;
      return Response.redirect(dest, 308);
    }
    if (isUnpaginatedArticlesGet(request, url)) {
      return streamArticles(env, ctx, url);
    }
    return nextWorker.fetch(request, env, ctx);
  },
};
