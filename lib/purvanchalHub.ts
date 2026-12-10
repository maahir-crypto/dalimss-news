import type { GetServerSideProps } from "next";
import prisma from "@/lib/prisma";
import { PURVANCHAL_DISTRICTS, purvanchalArticleWhere } from "@/lib/purvanchal";
import { TOPIC_HUB_PAGE_SIZE, isListingPageInRange, listingTotalPages, listingWindow, listingExcerpt, parsePageParam } from "@/lib/pagination";
import { listingHtmlCacheTag, setPublicPageCache } from "@/lib/publicCache";
import { cleanHubListingTitle } from "@/lib/listingTitle";
import { canonicalAuthorName } from "@/lib/seo";
import type { Article } from "@/types";
import { buildPurvanchalTodayBlock, type PurvanchalTodayBlock } from "@/lib/purvanchalToday";

export type PurvanchalHubProps = {
  districtSlug: string | null;
  articles: Article[];
  page: number;
  totalPages: number;
  totalCount: number;
  htmlLang: "hi";
  /** Page 1 only: newest stories with a dated Hindi heading. */
  today: PurvanchalTodayBlock | null;
};

export function makePurvanchalHubServerSideProps(districtPage = false): GetServerSideProps<PurvanchalHubProps> {
  return async (context) => {
    const districtSlug = districtPage ? context.params?.district : undefined;
    if (districtPage && (typeof districtSlug !== "string" || !PURVANCHAL_DISTRICTS.some((district) => district.slug === districtSlug))) {
      return { notFound: true };
    }
    const slug = typeof districtSlug === "string" ? districtSlug : undefined;
    const path = slug ? `/purvanchal-news/${slug}` : "/purvanchal-news";
    const page = parsePageParam(context.query.page);
    if (page === null) return { notFound: true };
    if (page === 1 && context.query.page !== undefined) {
      return { redirect: { destination: path, permanent: true } };
    }
    const where = purvanchalArticleWhere(slug);
    const totalCount = await prisma.article.count({ where });
    if (!isListingPageInRange(page, totalCount, TOPIC_HUB_PAGE_SIZE)) return { notFound: true };
    const rows = await prisma.article.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      ...listingWindow(page, TOPIC_HUB_PAGE_SIZE),
      select: {
        id: true, slug: true, title: true, content: true, mediaUrl: true,
        mediaType: true, readTimeInMinutes: true, category: true,
        customAuthor: true, createdAt: true, language: true,
      },
    });
    const articles: Article[] = rows.map((article) => ({
      id: article.id, slug: article.slug, title: cleanHubListingTitle(article.title),
      content: listingExcerpt(article.content), mediaUrl: article.mediaUrl,
      mediaType: article.mediaType as Article["mediaType"],
      createdAt: article.createdAt.toISOString(),
      authorName: canonicalAuthorName(article.customAuthor || "Dalimss News Desk"),
      authorAvatarUrl: "", readTimeInMinutes: article.readTimeInMinutes,
      claps: 0, commentsCount: 0, category: article.category, language: article.language,
    }));
    const district = PURVANCHAL_DISTRICTS.find((item) => item.slug === slug);
    const today = page === 1
      ? buildPurvanchalTodayBlock({
          placeHi: district ? district.nameHi : "पूर्वांचल",
          now: new Date(),
          stories: rows.map((row) => ({
            slug: row.slug,
            title: cleanHubListingTitle(row.title),
            publishedAt: row.createdAt,
          })),
        })
      : null;
    setPublicPageCache(context.req, context.res, listingHtmlCacheTag(path));
    return { props: { districtSlug: slug || null, articles, page,
      totalPages: listingTotalPages(totalCount, TOPIC_HUB_PAGE_SIZE), totalCount, htmlLang: "hi", today } };
  };
}
