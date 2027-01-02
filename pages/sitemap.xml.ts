// pages/sitemap.xml.ts
// Indexable https://dalimss.news URLs only. lastmod is a real content date or omitted.

import { purvanchalArticleWhere, purvanchalDistrictsForArticle } from "@/lib/purvanchal";
import { isDuplicateArticleCopy } from "@/lib/duplicateArticles";
import {
  isLegacyDailyPriceList,
  LEGACY_PRICE_LIST_CUTOFF_MS,
} from "@/lib/legacyPriceList";
import { EDUCATION_TOPICS, educationTopicIsIndexable, matchesEducationTopic } from "@/lib/educationTopics";
import { GetServerSideProps } from "next";
import prisma from "@/lib/prisma";
import { CATEGORIES, categoryTextMatches, getCategoriesByDbValue } from "@/lib/categories";
import { CATEGORY_HUB_PATHS } from "@/lib/publicPaths";
import {
  absoluteImageUrl,
  authorNameVariants,
  authorSlug,
  canonicalArticleSlug,
  canonicalAuthorName,
  isNewsroomByline,
} from "@/lib/seo";
import { LISTING_PAGE_SIZE, listingPath } from "@/lib/pagination";
import { activeStoryWhere } from "@/lib/storyLifetime";
import { xmlEscape } from "@/lib/xml";
import { isAllowedSitemapLoc } from "@/lib/sitemapLocs";
import {
  PRICE_INDEX_PATH,
  PRICE_HUBS,
  articlesForHub,
} from "@/lib/priceHubs";
import {
  bulkUpdatedAtMillis,
  contentLastMod,
  laterDate,
  maxDate,
} from "@/lib/sitemapDates";
import { TOPIC_HUBS, latestTopicHubLastMod } from "@/lib/topicHubs";
import { loadCivicUpdates, loadGurugramCivicUpdates } from "@/lib/civicUpdatesData";
import {
  CIVIC_UPDATES_PATH,
  GURUGRAM_CIVIC_UPDATES_PATH,
} from "@/lib/civicUpdatesCopy";
import {
  JOBS_GURUGRAM_PATH,
  JOBS_PATH,
  JOBS_VARANASI_PATH,
  matchesJobsCity,
  matchesJobsStory,
} from "@/lib/jobsHub";

const BASE_URL = "https://dalimss.news";

const Sitemap = () => null;

type ArticleRow = {
  slug: string;
  title: string;
  tags: string | null;
  createdAt: Date;
  updatedAt: Date;
  category: string | null;
  customAuthor: string | null;
  language: string;
  content: string | null;
  metaDescription: string | null;
  focusKeyword: string | null;
  lastmod: Date | null;
};

type UrlEntry = {
  loc: string;
  lastmod: Date | null;
  changefreq: string;
  priority: string;
  images?: string[];
};

function slugToName(slug: string): string {
  return slug
    .split("-")
    .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : ""))
    .join(" ");
}

/**
 * Slug of the public author page that lists this byline.
 * Case and stray whitespace resolve to the canonical name. A byline the
 * author route would not match, such as one with extra punctuation, stays out.
 */
function authorPageSlug(name: string): string | null {
  const normalized = name.trim().replace(/\s+/g, " ");
  if (!normalized) return null;
  const slug = authorSlug(normalized);
  if (!slug) return null;
  const lookup = canonicalAuthorName(slugToName(slug));
  const accepted = new Set(
    authorNameVariants(lookup).map((variant) =>
      variant.trim().replace(/\s+/g, " ").toLowerCase()
    )
  );
  if (!accepted.has(normalized.toLowerCase())) return null;
  return slug;
}

function isPublicSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-+[a-z0-9]+)*$/.test(slug);
}

function absoluteUrl(path: string): string {
  if (!path) return BASE_URL;
  return `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function renderUrl(entry: UrlEntry): string {
  const lastmod = entry.lastmod
    ? `\n        <lastmod>${xmlEscape(entry.lastmod.toISOString())}</lastmod>`
    : "";
  const images = (entry.images || [])
    .map((image) => `<image:image><image:loc>${xmlEscape(image)}</image:loc></image:image>`)
    .join("");
  return `
      <url>
        <loc>${xmlEscape(entry.loc)}</loc>${lastmod}${images}
      </url>`;
}

/**
 * Page 1 listing URL only. Later ?page=N URLs stay crawlable via rel prev/next
 * and Load More, but are omitted from the main sitemap.
 */
function listingEntries(
  pathname: string,
  items: ArticleRow[],
  _totalCount: number,
  changefreq: string,
  priority: string
): UrlEntry[] {
  const slice = items.slice(0, LISTING_PAGE_SIZE);
  return [
    {
      loc: absoluteUrl(listingPath(pathname, 1)),
      lastmod: maxDate(slice.map((item) => item.lastmod)),
      changefreq,
      priority,
    },
  ];
}

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
  const recentImageRows = prisma.article.findMany({
      select: { slug: true, mediaUrl: true, mediaType: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 1500,
    }).catch((err) => {
      console.error("Sitemap images failed:", err);
      return [] as { slug: string; mediaUrl: string | null; mediaType: string | null }[];
    });

  const [articles, stories, podcastEpisodes, civicUpdates, gurugramCivicUpdates, purvanchalArticles] = await Promise.all([
    prisma.article.findMany({
      select: {
        slug: true,
        title: true,
        tags: true,
        createdAt: true,
        updatedAt: true,
        category: true,
        customAuthor: true,
        language: true,
        // content is loaded separately, only for legacy price-list candidates,
        // so the Worker does not hold every article body in memory.
        metaDescription: true,
        focusKeyword: true,
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),
    prisma.webStory.findMany({
      // Same filter as pages/stories/[slug].tsx, so expired or unpublished
      // stories that would 404 are not listed.
      where: activeStoryWhere(),
      select: {
        slug: true,
        createdAt: true,
        updatedAt: true,
        published: true,
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.podcastEpisode.findMany({
      where: { published: true },
      select: {
        slug: true,
        updatedAt: true,
        publishedAt: true,
      },
      orderBy: { publishedAt: "desc" },
    }),
    loadCivicUpdates(new Date()),
    loadGurugramCivicUpdates(new Date()),
    prisma.article.findMany({
      where: purvanchalArticleWhere(),
      select: { slug: true, tags: true, category: true, createdAt: true },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),
  ]);

  const civicLastMod = civicUpdates.newestPublishedAt
    ? new Date(civicUpdates.newestPublishedAt)
    : null;
  const gurugramCivicLastMod = gurugramCivicUpdates.newestPublishedAt
    ? new Date(gurugramCivicUpdates.newestPublishedAt)
    : null;

  // isLegacyDailyPriceList only reads content for pre-cutoff price-list rows,
  // and treats missing content as "not a thin page". Load bodies only for
  // those candidates so the URL set stays identical without fetching every body.
  const legacyCutoff = new Date(LEGACY_PRICE_LIST_CUTOFF_MS);
  const legacyCandidates = await prisma.article.findMany({
    where: {
      createdAt: { lt: legacyCutoff },
      OR: [
        { slug: { contains: "price-list", mode: "insensitive" } },
        { title: { contains: "price list", mode: "insensitive" } },
        { title: { contains: "rate list", mode: "insensitive" } },
      ],
    },
    select: { id: true, slug: true, content: true },
  });
  const legacyContentBySlug = new Map(
    legacyCandidates.map((row) => [row.slug, row.content])
  );

  const bulkUpdatedAt = bulkUpdatedAtMillis(
    articles.map((article) => article.updatedAt)
  );

  const preparedArticles: ArticleRow[] = articles.map((article) => ({
    ...article,
    content: legacyContentBySlug.has(article.slug)
      ? legacyContentBySlug.get(article.slug) ?? null
      : null,
    lastmod: contentLastMod(article, bulkUpdatedAt),
  }));

  // Include lead images for recent articles without loading media for the entire archive.
  const recentImages = new Map<string, string>();
  for (const row of await recentImageRows) {
    if (!row.mediaUrl || row.mediaType === "video") continue;
    const image = absoluteImageUrl(row.mediaUrl);
    if (image.startsWith("https://") || image.startsWith("http://")) {
      recentImages.set(row.slug, image);
    }
  }

  const articleUrls = new Map<string, UrlEntry & { canonical: boolean }>();
  for (const article of preparedArticles) {
    const slug = canonicalArticleSlug(article.slug);
    if (!isPublicSlug(slug) || isDuplicateArticleCopy(article.slug)) continue;
    if (isLegacyDailyPriceList(article)) continue;
    const loc = absoluteUrl(`/articles/${slug}`);
    const canonical = article.slug === slug;
    const existing = articleUrls.get(loc);
    if (existing?.canonical) continue;
    if (existing && !canonical) continue;
    const image = recentImages.get(article.slug);
    articleUrls.set(loc, {
      loc,
      lastmod: article.lastmod,
      changefreq: "daily",
      priority: "0.8",
      canonical,
      ...(image ? { images: [image] } : {}),
    });
  }

  const englishArticles = preparedArticles.filter(
    (article) => article.language !== "hi"
  );
  const hindiArticles = preparedArticles.filter(
    (article) => article.language === "hi"
  );

  const categoryLastMod = new Map<string, Date | null>();
  for (const article of englishArticles) {
    for (const category of getCategoriesByDbValue(article.category)) {
      categoryLastMod.set(
        category.slug,
        laterDate(categoryLastMod.get(category.slug), article.lastmod)
      );
    }
  }

  const authors = new Map<string, ArticleRow[]>();
  for (const article of preparedArticles) {
    if (!article.customAuthor?.trim()) continue;
    // Desk labels such as Dalimss Editorial Team are not author archives.
    // /author/[slug] 404s when a slug has no published articles.
    if (isNewsroomByline(article.customAuthor)) continue;
    const slug = authorPageSlug(article.customAuthor);
    if (!slug || isNewsroomByline(slugToName(slug))) continue;
    const bucket = authors.get(slug) || [];
    bucket.push(article);
    authors.set(slug, bucket);
  }

  const newestArticle = maxDate(englishArticles.map((article) => article.lastmod));
  const jobsArticles = preparedArticles.filter((article) => matchesJobsStory(article));
  const jobsLastMod = maxDate(jobsArticles.map((article) => article.lastmod));
  const jobsVaranasiLastMod = maxDate(
    jobsArticles
      .filter((article) => matchesJobsCity(article, "varanasi"))
      .map((article) => article.lastmod)
  );
  const jobsGurugramLastMod = maxDate(
    jobsArticles
      .filter((article) => matchesJobsCity(article, "gurugram"))
      .map((article) => article.lastmod)
  );
  const episodeBulkUpdatedAt = bulkUpdatedAtMillis(
    podcastEpisodes.map((episode) => episode.updatedAt)
  );
  const episodeLastMods = podcastEpisodes.map((episode) =>
    contentLastMod(episode, episodeBulkUpdatedAt)
  );
  const newestEpisode = maxDate(episodeLastMods);

  const staticPages: UrlEntry[] = [
    { path: "", priority: "1.0", freq: "hourly", lastmod: newestArticle },
    { path: "/ott", priority: "0.9", freq: "daily", lastmod: newestEpisode },
    { path: "/about", priority: "0.6", freq: "monthly", lastmod: new Date("2027-01-02T00:00:00+05:30") },
    { path: "/masthead", priority: "0.5", freq: "monthly", lastmod: null },
    { path: "/fact-checking", priority: "0.5", freq: "monthly", lastmod: null },
    { path: "/how-we-use-ai", priority: "0.5", freq: "monthly", lastmod: null },
    { path: "/ownership", priority: "0.5", freq: "monthly", lastmod: null },
    { path: "/contact", priority: "0.5", freq: "monthly", lastmod: null },
    { path: "/app", priority: "0.8", freq: "weekly", lastmod: new Date("2027-01-02T00:00:00+05:30") },
    { path: JOBS_PATH, priority: "0.8", freq: "hourly", lastmod: jobsLastMod },
    { path: JOBS_VARANASI_PATH, priority: "0.8", freq: "hourly", lastmod: jobsVaranasiLastMod },
    { path: JOBS_GURUGRAM_PATH, priority: "0.8", freq: "hourly", lastmod: jobsGurugramLastMod },
    { path: "/privacy-policy", priority: "0.3", freq: "monthly", lastmod: null },
    { path: "/editorial-policy", priority: "0.5", freq: "monthly", lastmod: null },
    { path: "/corrections-policy", priority: "0.5", freq: "monthly", lastmod: null },
    { path: "/authors", priority: "0.5", freq: "weekly", lastmod: newestArticle },
    { path: "/terms-and-conditions", priority: "0.3", freq: "monthly", lastmod: null },
    { path: "/advertise-with-us", priority: "0.3", freq: "monthly", lastmod: null },
    {
      path: "/varanasi-news",
      priority: "0.9",
      freq: "hourly",
      lastmod: categoryLastMod.get("varanasi") || null,
    },
    {
      path: CIVIC_UPDATES_PATH,
      priority: "0.8",
      freq: "hourly",
      lastmod: civicLastMod,
    },
    {
      path: GURUGRAM_CIVIC_UPDATES_PATH,
      priority: "0.8",
      freq: "hourly",
      lastmod: gurugramCivicLastMod,
    },
    {
      path: "/gurugram-news",
      priority: "0.9",
      freq: "hourly",
      lastmod: categoryLastMod.get("gurgaon") || null,
    },
    {
      path: "/bhu-news",
      priority: "0.8",
      freq: "hourly",
      lastmod: latestTopicHubLastMod(
        TOPIC_HUBS.bhu,
        englishArticles,
        categoryLastMod.get("varanasi") || newestArticle
      ),
    },
    {
      path: "/varanasi-infrastructure",
      priority: "0.8",
      freq: "hourly",
      lastmod: latestTopicHubLastMod(
        TOPIC_HUBS["varanasi-infrastructure"],
        englishArticles,
        categoryLastMod.get("varanasi") || newestArticle
      ),
    },
    {
      path: "/kashi-vishwanath-news",
      priority: "0.8",
      freq: "hourly",
      lastmod: latestTopicHubLastMod(
        TOPIC_HUBS["kashi-vishwanath"],
        englishArticles,
        categoryLastMod.get("varanasi") || newestArticle
      ),
    },
    {
      path: "/varanasi-airport-news",
      priority: "0.8",
      freq: "hourly",
      lastmod: latestTopicHubLastMod(
        TOPIC_HUBS["varanasi-airport"],
        englishArticles,
        categoryLastMod.get("varanasi") || newestArticle
      ),
    },
  ].map((page) => ({
    loc: absoluteUrl(page.path),
    lastmod: page.lastmod,
    changefreq: page.freq,
    priority: page.priority,
  }));

  const articleListing = listingEntries(
    "/articles",
    englishArticles,
    englishArticles.length,
    "hourly",
    "0.9"
  );
  const hindiListing = listingEntries(
    "/hindi",
    hindiArticles,
    hindiArticles.length,
    "hourly",
    "0.9"
  );

  const authorUrls: UrlEntry[] = Array.from(authors.entries()).flatMap(
    ([slug, rows]) => {
      if (!rows.length || !isPublicSlug(slug)) return [];
      if (isNewsroomByline(slugToName(slug))) return [];
      return [
        {
          loc: absoluteUrl(`/author/${slug}`),
          lastmod: maxDate(rows.map((item) => item.lastmod)),
          changefreq: "weekly",
          priority: "0.5",
        },
      ];
    }
  );

  const storyBulkUpdatedAt = bulkUpdatedAtMillis(
    stories.map((story) => story.updatedAt)
  );
  const storyUrls: UrlEntry[] = stories.flatMap((story) => {
    if (!story.published || !isPublicSlug(story.slug)) return [];
    return [
      {
        loc: absoluteUrl(`/stories/${story.slug}`),
        lastmod: contentLastMod(
          {
            updatedAt: story.updatedAt,
            publishedAt: story.createdAt,
            createdAt: story.createdAt,
          },
          storyBulkUpdatedAt
        ),
        changefreq: "daily",
        priority: "0.8",
      },
    ];
  });

  const episodeUrls: UrlEntry[] = podcastEpisodes.flatMap((episode, index) => {
    if (!isPublicSlug(episode.slug)) return [];
    return [
      {
        loc: absoluteUrl(`/ott/${episode.slug}`),
        lastmod: episodeLastMods[index] || null,
        changefreq: "weekly",
        priority: "0.8",
      },
    ];
  });

  // Keep empty category pages out of the sitemap until an English article matches.
  // City categories already appear as /varanasi-news and /gurugram-news above.
  const categoryUrls: UrlEntry[] = CATEGORIES.filter((category) =>
    !CATEGORY_HUB_PATHS[category.slug] &&
    englishArticles.some((article) => {
      return categoryTextMatches(article.category, category.dbValues);
    })
  ).map((category) => ({
    loc: absoluteUrl(`/category/${category.slug}`),
    lastmod: categoryLastMod.get(category.slug) || null,
    changefreq: "hourly",
    priority: String(category.priority),
  }));

  const priceHubEntries: UrlEntry[] = [];
  let newestPriceGuide: Date | null = null;
  for (const hub of PRICE_HUBS) {
    const ordered = articlesForHub(preparedArticles, hub.slug);
    if (ordered.length === 0) continue;
    newestPriceGuide = laterDate(
      newestPriceGuide,
      maxDate(ordered.map((article) => article.lastmod))
    );
    priceHubEntries.push(
      ...listingEntries(hub.path, ordered, ordered.length, "daily", "0.7")
    );
  }
  if (priceHubEntries.length > 0) {
    priceHubEntries.unshift({
      loc: absoluteUrl(PRICE_INDEX_PATH),
      lastmod: newestPriceGuide,
      changefreq: "daily",
      priority: "0.7",
    });
  }

  const districtDates = new Map<string, Date>();
  for (const article of purvanchalArticles) {
    for (const slug of purvanchalDistrictsForArticle({ ...article, language: "hi" })) {
      if (!districtDates.has(slug)) districtDates.set(slug, article.createdAt);
    }
  }
  // Empty hubs render noindex, so they stay out of the sitemap until a story is tagged.
  const purvanchalEntries: UrlEntry[] = purvanchalArticles.length === 0 ? [] : [
    { loc: absoluteUrl("/purvanchal-news"), lastmod: purvanchalArticles[0]?.createdAt || null, changefreq: "hourly", priority: "0.8" },
    ...Array.from(districtDates, ([slug, lastmod]) => ({
      loc: absoluteUrl(`/purvanchal-news/${slug}`), lastmod, changefreq: "hourly", priority: "0.7",
    })),
  ];

  // Education exam and board topic hubs, only once they have enough stories
  // to be indexable (thin topics render noindex and stay out).
  const educationTopicEntries: UrlEntry[] = [];
  const topicPool = englishArticles.filter((article) => !isDuplicateArticleCopy(article.slug));
  for (const topic of EDUCATION_TOPICS) {
    const matched = topicPool.filter((article) => matchesEducationTopic(topic, article));
    if (!educationTopicIsIndexable(matched.length)) continue;
    educationTopicEntries.push({
      loc: absoluteUrl(`/education/${topic.slug}`),
      lastmod: maxDate(matched.slice(0, 30).map((article) => article.lastmod)),
      changefreq: "daily",
      priority: "0.7",
    });
  }

  const entries = [
    ...staticPages,
    ...purvanchalEntries,
    ...educationTopicEntries,
    ...articleListing,
    ...hindiListing,
    ...categoryUrls,
    ...priceHubEntries,
    ...authorUrls,
    {
      loc: absoluteUrl("/author/dalimss-news-desk"),
      lastmod: newestArticle,
      changefreq: "weekly",
      priority: "0.3",
    },
    ...storyUrls,
    ...episodeUrls,
    ...Array.from(articleUrls.values()).map(
      ({ loc, lastmod, changefreq, priority, images }) => ({
        loc,
        lastmod,
        changefreq,
        priority,
        ...(images ? { images } : {}),
      })
    ),
  ];

  for (const entry of entries) {
    if (entry.loc === BASE_URL + "/app") {
      entry.images = [
        BASE_URL + "/app-screens/en-01-city-news.webp",
        BASE_URL + "/app-screens/en-04-sources.webp",
        BASE_URL + "/app-screens/en-07-language.webp",
      ];
    }
  }

  const seen = new Set<string>();
  const uniqueEntries = entries.filter((entry) => {
    if (!isAllowedSitemapLoc(entry.loc) || seen.has(entry.loc)) return false;
    seen.add(entry.loc);
    return true;
  });

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${uniqueEntries
    .map(renderUrl)
    .join("")}
</urlset>
`;

  res.setHeader("Content-Type", "text/xml; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=600, stale-while-revalidate=1200"
  );
  res.write(sitemap);
  res.end();

  return { props: {} };
};

export default Sitemap;
