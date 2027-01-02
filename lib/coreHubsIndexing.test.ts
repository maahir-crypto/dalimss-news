import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { GetServerSidePropsContext } from "next";
import { readFileSync } from "node:fs";
import prisma from "./prisma";
import { articleDistrictBreadcrumb, articleHubLinks } from "./articleHubLinks";
import { HUB_READING_GUIDES, hubReadingGroups, type ReadingHub } from "./hubReadingGuide";
import { PUBLIC_PAGE_CACHE_CONTROL, setPublicPageCache } from "./publicCache";
import { loadAppLatestStories } from "./appLatestStories";
import { listingHtmlCacheTags } from "./revalidate";
import { TOPIC_HUBS, makeTopicHubServerSideProps } from "./topicHubs";
import { toListingArticle } from "./listingArticle";
import HubReadingGuide from "../components/HubReadingGuide";
import TopicHubPage from "../components/TopicHubPage";
import PurvanchalHubPage from "../components/PurvanchalHubPage";
import CategoryPage from "../pages/category/[slug]";
import AppPage, { getServerSideProps as appProps } from "../pages/app";
import { getCategoryBySlug } from "./categories";
import { RelatedArticles } from "../components/RelatedArticles";

// tsx uses classic JSX for existing Next pages that rely on Next's automatic runtime.
(globalThis as typeof globalThis & { React: typeof React }).React = React;

const date = "2027-01-02T06:45:00.000Z";
const updatedDate = "2027-01-02T08:00:00.000Z";
const story = (slug: string, title: string) => ({ slug, title, createdAt: date });
const samples = {
  varanasi: [story("varanasi-bhu-admissions", "BHU admissions open"), story("varanasi-boat-fares", "Varanasi boat fares")],
  gurugram: [story("gurugram-sector57-store", "Gurugram Sector 57 store opens"), story("gurugram-traffic", "Gurugram traffic diversion")],
  purvanchal: [story("gorakhpur-exam-form", "गोरखपुर परीक्षा फॉर्म की तिथि"), story("kushinagar-tender", "कुशीनगर सफाई कार्यों की निविदा")],
  education: [story("cuet-pg-registration", "CUET PG registration opens"), story("cbse-practicals", "CBSE practical exams")],
};

for (const hub of Object.keys(samples) as ReadingHub[]) {
  const stories = samples[hub];
  const groups = hubReadingGroups(hub, stories);
  assert.equal(groups.length, 2);
  assert.ok(groups.flatMap((group) => group.items).every((item) => stories.includes(item)));
  const html = renderToStaticMarkup(React.createElement(HubReadingGuide, { hub, articles: stories }));
  for (const item of stories) assert.ok(html.includes(`href="/articles/${item.slug}"`));
  assert.ok(html.includes(`dateTime="${date}"`));
  assert.equal(/[\u2013\u2014]/.test(HUB_READING_GUIDES[hub].intro), false);
  assert.deepEqual(hubReadingGroups(hub, []), []);
}
const many = Array.from({ length: 30 }, (_, index) => story(`exam-${index}`, "School exam application"));
const picks = hubReadingGroups("education", many).flatMap((group) => group.items);
assert.ok(picks.length <= 6);
assert.equal(new Set(picks.map((item) => item.slug)).size, picks.length);
assert.deepEqual(hubReadingGroups("varanasi", [story("other", "Unrelated headline")]), []);
assert.equal(renderToStaticMarkup(React.createElement(HubReadingGuide, { hub: "varanasi", articles: [] })), "");
const hindiGuide = HUB_READING_GUIDES.purvanchal;
assert.equal(/[a-z]/i.test(JSON.stringify({ ...hindiGuide, topics: hindiGuide.topics.map(({ heading, advice }) => [heading, advice]) }).replace(/"\w+":/g, "")), false);

const local = { slug: "varanasi-school-notice", category: "Uttar Pradesh, Education", language: "en" };
assert.deepEqual(articleHubLinks(local).map((link) => link.href), ["/varanasi-news", "/category/education", "/app"]);
assert.equal(articleHubLinks({ ...local, slug: "gurgaon-varanasi-school" })[0].href, "/gurugram-news");
const hindi = { slug: "gorakhpur-exam-notice", category: "India, Purvanchal, Education", language: "hi" };
assert.deepEqual(articleHubLinks(hindi).map((link) => link.href), ["/purvanchal-news", "/category/education", "/app"]);
assert.deepEqual(articleDistrictBreadcrumb(hindi), { name: "गोरखपुर समाचार", href: "/purvanchal-news/gorakhpur" });
assert.equal(articleDistrictBreadcrumb({ ...hindi, language: "en" }), null);
assert.equal(articleDistrictBreadcrumb({ ...hindi, slug: "state-gorakhpur-news" }), null);
assert.deepEqual(articleHubLinks({ slug: "tech-story", category: "Technology" }), []);
const relatedHtml = renderToStaticMarkup(React.createElement(RelatedArticles, { articles: [], hubLinks: articleHubLinks(local) }));
assert.ok(relatedHtml.includes('href="/varanasi-news"'));
assert.ok(relatedHtml.includes('href="/category/education"'));
assert.ok(relatedHtml.includes('href="/app"'));
assert.ok(relatedHtml.includes("Read Dalimss News in the app"));
assert.equal(articleHubLinks(hindi).find((link) => link.href === "/app")?.label, "Dalimss News ऐप में खबरें पढ़ें");
for (const category of ["Varanasi", "Gurugram", "Education"]) {
  assert.ok(articleHubLinks({ slug: "local-report", category, language: "en" }).some((link) => link.href === "/app"));
}
assert.ok(listingHtmlCacheTags(local).includes("listing-app"));
assert.ok(listingHtmlCacheTags(hindi).includes("listing-hindi"));
const moved = listingHtmlCacheTags({ ...hindi, previous: { language: "en" } });
assert.ok(moved.includes("listing-app") && moved.includes("listing-hindi"));

const headers = new Map<string, unknown>();
const context = (cookie?: string) => ({
  query: {}, req: { headers: { cookie } },
  res: { setHeader: (name: string, value: unknown) => headers.set(name, value) },
} as unknown as GetServerSidePropsContext);
setPublicPageCache(context().req, context().res, "listing-app");
assert.equal(headers.get("Cache-Control"), PUBLIC_PAGE_CACHE_CONTROL);
assert.equal(headers.get("Vercel-Cache-Tag"), "listing-app");
headers.clear();
setPublicPageCache(context("__Secure-next-auth.session-token.0=test").req, context().res, "listing-app");
assert.equal(headers.get("Cache-Control"), "private, no-store");
assert.equal(headers.has("Vercel-Cache-Tag"), false);

async function main() {
  const original = { count: prisma.article.count, findMany: prisma.article.findMany, findFirst: prisma.article.findFirst };
  let queries: Record<string, unknown>[] = [];
  let counts = 0;
  const rows = samples.varanasi.map((item, index) => ({ ...item, id: index + 1, createdAt: new Date(item.createdAt), updatedAt: new Date(index === 0 ? updatedDate : "2027-01-02T09:00:00.000Z"), content: "Published report", mediaUrl: null, mediaType: null, readTimeInMinutes: 1, category: "Varanasi, Education", customAuthor: null }));
  prisma.article.count = (async () => { counts++; return 2; }) as typeof prisma.article.count;
  prisma.article.findMany = (async (query: Record<string, unknown>) => { queries.push(query); return rows; }) as unknown as typeof prisma.article.findMany;
  prisma.article.findFirst = (async () => { throw new Error("Page 1 must reuse loaded rows for freshness"); }) as unknown as typeof prisma.article.findFirst;
  try {
    const latest = await loadAppLatestStories();
    assert.equal(queries.length, 1);
    assert.equal(counts, 0);
    assert.equal(queries[0].take, 6);
    assert.deepEqual(queries[0].select, { slug: true, title: true, createdAt: true });
    assert.deepEqual(queries[0].orderBy, [{ createdAt: "desc" }, { id: "desc" }]);
    assert.ok(JSON.stringify(queries[0].where).includes('"language":"hi"'));
    assert.ok(JSON.stringify(queries[0].where).includes('"notIn"'));
    assert.equal(latest[0].createdAt, date);
    const appHtml = renderToStaticMarkup(React.createElement(AppPage, { latestStories: latest }));
    for (const item of latest) assert.ok(appHtml.includes(`href="/articles/${item.slug}"`));
    headers.clear();
    const result = await appProps(context());
    assert.ok("props" in result);
    assert.equal(headers.get("Cache-Control"), PUBLIC_PAGE_CACHE_CONTROL);
    assert.equal(headers.get("Vercel-Cache-Tag"), "listing-app");

    queries = [];
    const hub = await makeTopicHubServerSideProps("varanasi")(context());
    assert.ok("props" in hub);
    if (!("props" in hub)) throw new Error("Expected hub props");
    const props = await hub.props;
    assert.equal(queries.length, 2, "story query and latest rail only, plus one count");
    assert.equal(counts, 1);
    assert.equal(props.latestUpdate, updatedDate);
    assert.equal(queries[0].select && (queries[0].select as Record<string, unknown>).updatedAt, true);
    assert.equal(headers.get("Cache-Control"), PUBLIC_PAGE_CACHE_CONTROL);
    assert.equal(props.cityToday?.items[0].slug, rows[0].slug);
    assert.equal(queries[0].take, 38);
    assert.equal(queries[1].take, 12);
    const html = renderToStaticMarkup(React.createElement(TopicHubPage, props));
    for (const item of rows) assert.ok(html.includes(`href="/articles/${item.slug}"`));
    assert.ok(html.includes("Plan your day in Varanasi"));

    for (const slug of Object.keys(TOPIC_HUBS)) {
      const result = await makeTopicHubServerSideProps(slug)(context());
      assert.ok("props" in result);
      if (!("props" in result)) throw new Error("Expected topic hub props");
      assert.equal((await result.props).latestUpdate, updatedDate, slug);
    }
    const savedUpdatedAt = rows[0].updatedAt;
    rows[0].updatedAt = null as unknown as Date;
    const fallbackHub = await makeTopicHubServerSideProps("bhu")(context());
    assert.ok("props" in fallbackHub);
    if ("props" in fallbackHub) assert.equal((await fallbackHub.props).latestUpdate, date);
    rows[0].updatedAt = savedUpdatedAt;

    const articles = rows.map((row) => toListingArticle(row));
    const educationHtml = renderToStaticMarkup(React.createElement(CategoryPage, { category: getCategoryBySlug("education")!, articles, page: 1, totalPages: 2, totalCount: 21 }));
    assert.ok(educationHtml.includes("21 articles published"));
    assert.ok(educationHtml.includes('href="/category/education?page=2"'));
    for (const item of articles) assert.ok(educationHtml.includes(`href="/articles/${item.slug}"`));
    const hindiArticles = samples.purvanchal.map((item, index) => ({ ...articles[index], ...item, language: "hi", category: "Purvanchal" }));
    const purvanchalHtml = renderToStaticMarkup(React.createElement(PurvanchalHubPage, { districtSlug: null, articles: hindiArticles, page: 1, totalPages: 2, totalCount: 31, htmlLang: "hi", today: null }));
    assert.ok(purvanchalHtml.includes("31 खबरें"));
    assert.ok(purvanchalHtml.includes('href="/purvanchal-news?page=2"'));
    for (const item of hindiArticles) assert.ok(purvanchalHtml.includes(`href="/articles/${item.slug}"`));

    // Older pages retain story access, offset pagination, and their existing canonical path.
    prisma.article.count = (async () => 31) as typeof prisma.article.count;
    prisma.article.findFirst = (async (query: Record<string, unknown>) => {
      assert.deepEqual(query.select, { createdAt: true, updatedAt: true });
      return { createdAt: new Date(date), updatedAt: new Date(updatedDate) };
    }) as unknown as typeof prisma.article.findFirst;
    queries = [];
    const archiveContext = context();
    archiveContext.query.page = "2";
    const archive = await makeTopicHubServerSideProps("varanasi")(archiveContext);
    assert.ok("props" in archive);
    if (!("props" in archive)) throw new Error("Expected archive props");
    const archiveProps = await archive.props;
    assert.equal(queries[0].skip, 30);
    assert.equal(queries[0].take, 30);
    assert.equal(archiveProps.cityToday, null);
    assert.equal(archiveProps.latestUpdate, updatedDate);
    const archiveHtml = renderToStaticMarkup(React.createElement(TopicHubPage, archiveProps));
    assert.equal(archiveHtml.includes("Plan your day in Varanasi"), false);
    for (const item of rows) assert.ok(archiveHtml.includes(`href="/articles/${item.slug}"`));
    const originalConsoleError = console.error;
    const messages: unknown[][] = [];
    console.error = (...args) => { messages.push(args); };
    prisma.article.findMany = (async () => { throw new Error("sensitive database connection details"); }) as unknown as typeof prisma.article.findMany;
    try {
      headers.clear();
      const degraded = await appProps(context());
      assert.ok("props" in degraded);
      if (!("props" in degraded)) throw new Error("Expected app props");
      const degradedProps = await degraded.props;
      assert.deepEqual(degradedProps.latestStories, []);
      assert.equal(headers.get("Cache-Control"), "private, no-store");
      assert.deepEqual(messages, [["Unable to load latest app stories."]]);
      const degradedHtml = renderToStaticMarkup(React.createElement(AppPage, degradedProps));
      assert.ok(degradedHtml.includes("Dalimss News App: Hyperlocal News in 60 Words"));
      assert.ok(degradedHtml.includes("play.google.com"));
      assert.ok(degradedHtml.includes("apps.apple.com"));
    } finally {
      console.error = originalConsoleError;
    }
  } finally {
    Object.assign(prisma.article, original);
  }

  const sitemap = readFileSync(new URL("../pages/sitemap.xml.ts", import.meta.url), "utf8");
  for (const path of ["/varanasi-news", "/gurugram-news", "/purvanchal-news", "/app"]) assert.ok(sitemap.includes(`"${path}"`));
  assert.ok(sitemap.includes("lastmod: newestArticle"));
  console.log("coreHubsIndexing.test.ts ok");
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
