import assert from "node:assert/strict";
import type { GetServerSidePropsContext } from "next";
import prisma from "./prisma";
import { makePurvanchalHubServerSideProps } from "./purvanchalHub";
import { TOPIC_HUB_PAGE_SIZE } from "./pagination";

async function main() {
  const originalCount = prisma.article.count;
  const originalFindMany = prisma.article.findMany;
  let count = 0;
  let reads = 0;
  let query: Record<string, unknown> | undefined;
  const headers = new Map<string, unknown>();
  const context = (page?: string | string[], district?: string) => ({
    query: page === undefined ? {} : { page },
    params: district === undefined ? {} : { district },
    req: { headers: {} },
    res: { setHeader: (key: string, value: unknown) => headers.set(key, value) },
  } as unknown as GetServerSidePropsContext);
  prisma.article.count = (async () => { reads++; return count; }) as typeof originalCount;
  prisma.article.findMany = (async (args: Record<string, unknown>) => { query = args; return []; }) as unknown as typeof originalFindMany;
  try {
    const hub = makePurvanchalHubServerSideProps();
    const district = makePurvanchalHubServerSideProps(true);
    assert.deepEqual(await district(context(undefined, "varanasi")), { notFound: true });
    for (const page of ["0", "-1", "abc", ["1", "2"]]) {
      assert.deepEqual(await hub(context(page)), { notFound: true });
    }
    assert.deepEqual(await hub(context("1")), { redirect: { destination: "/purvanchal-news", permanent: true } });
    assert.deepEqual(await district(context("1", "ballia")), { redirect: { destination: "/purvanchal-news/ballia", permanent: true } });
    assert.equal(reads, 0);
    const empty = await hub(context());
    assert.ok("props" in empty);
    if ("props" in empty) {
      const props = await empty.props;
      assert.equal(props.totalCount, 0);
      assert.equal(props.htmlLang, "hi");
      assert.equal(props.page, 1);
    }
    assert.equal(headers.get("Vercel-Cache-Tag"), "listing-purvanchal-news");
    assert.deepEqual(await hub(context("2")), { notFound: true });
    const emptyDistrict = await district(context(undefined, "ballia"));
    assert.ok("props" in emptyDistrict);
    assert.equal(headers.get("Vercel-Cache-Tag"), "listing-purvanchal-news-ballia");
    count = TOPIC_HUB_PAGE_SIZE + 1;
    assert.ok("props" in await district(context("2", "ballia")));
    assert.equal(query?.skip, TOPIC_HUB_PAGE_SIZE);
    assert.equal(query?.take, TOPIC_HUB_PAGE_SIZE);
    assert.deepEqual(query?.orderBy, [{ createdAt: "desc" }, { id: "desc" }]);
    assert.deepEqual(await district(context("3", "ballia")), { notFound: true });
  } finally {
    prisma.article.count = originalCount;
    prisma.article.findMany = originalFindMany;
  }
  console.log("purvanchalHub.test.ts ok");
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
