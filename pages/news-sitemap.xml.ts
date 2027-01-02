// pages/news-sitemap.xml.ts
// Google News sitemap: articles from the last 2 days only.

import { isDuplicateArticleCopy } from "@/lib/duplicateArticles";
import { isEvergreenGuide } from "@/lib/isEvergreenGuide";
import { GetServerSideProps } from "next";
import prisma from "@/lib/prisma";
import { decodeEntities } from "@/lib/decodeEntities";
import {
  NEWS_SITEMAP_CACHE_CONTROL,
  setCrawlerFileCache,
} from "@/lib/publicCache";
import { xmlEscape } from "@/lib/xml";
import { SITE_URL, absoluteImageUrl, canonicalArticleSlug, toISOWithTZ } from "@/lib/seo";
import { validDate } from "@/lib/sitemapDates";

const NewsSitemap = () => null;

const PUBLICATION_NAME = "Dalimss News";

function isPublicSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-+[a-z0-9]+)*$/.test(slug);
}

export const getServerSideProps: GetServerSideProps = async ({ req, res }) => {
  const now = new Date();
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);

  const articles = await prisma.article.findMany({
    where: {
      createdAt: {
        gte: twoDaysAgo,
        lte: now,
      },
    },
    select: {
      slug: true,
      title: true,
      category: true,
      createdAt: true,
      language: true,
      mediaUrl: true,
      mediaType: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 1000,
  });

  const byLoc = new Map<
    string,
    { loc: string; title: string; createdAt: Date; language: string; canonical: boolean; image: string | null }
  >();

  for (const article of articles) {
    const title = decodeEntities(article.title).trim();
    const publishedAt = validDate(article.createdAt);
    const slug = canonicalArticleSlug(article.slug);
    if (!title || !publishedAt || !isPublicSlug(slug)) continue;
    if (isDuplicateArticleCopy(article.slug)) continue;
    if (
      isEvergreenGuide({
        slug: article.slug,
        title,
        category: article.category,
      })
    ) {
      continue;
    }
    if (publishedAt < twoDaysAgo || publishedAt > now) continue;

    const loc = `${SITE_URL}/articles/${slug}`;
    let image: string | null = null;
    if (article.mediaUrl && article.mediaType !== "video") {
      const candidate = absoluteImageUrl(article.mediaUrl);
      if (candidate.startsWith("https://") || candidate.startsWith("http://")) {
        image = candidate;
      }
    }
    const existing = byLoc.get(loc);
    const canonical = article.slug === slug;
    if (existing && (existing.canonical || !canonical)) continue;

    byLoc.set(loc, {
      loc,
      title,
      createdAt: publishedAt,
      language: article.language === "hi" ? "hi" : "en",
      canonical,
      image,
    });
  }

  const urls = Array.from(byLoc.values())
    .map(
      (article) => `
    <url>
      <loc>${xmlEscape(article.loc)}</loc>
      <news:news>
        <news:publication>
          <news:name>${xmlEscape(PUBLICATION_NAME)}</news:name>
          <news:language>${article.language}</news:language>
        </news:publication>
        <news:publication_date>${xmlEscape(toISOWithTZ(article.createdAt))}</news:publication_date>
        <news:title>${xmlEscape(article.title)}</news:title>
      </news:news>${article.image ? `
      <image:image>
        <image:loc>${xmlEscape(article.image)}</image:loc>
      </image:image>` : ""}
    </url>`
    )
    .join("");

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}
</urlset>
`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  setCrawlerFileCache(req, res, NEWS_SITEMAP_CACHE_CONTROL);
  res.write(sitemap);
  res.end();

  return { props: {} };
};

export default NewsSitemap;
