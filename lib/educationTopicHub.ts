import type { GetServerSideProps } from "next";
import prisma from "@/lib/prisma";
import { englishArticleWhere } from "@/lib/articleLanguage";
import { listingSlugNotIn } from "@/lib/listingExclusions";
import { listingExcerpt } from "@/lib/pagination";
import { cleanHubListingTitle } from "@/lib/listingTitle";
import {
  listingHtmlCacheTag,
  setEducationTopicPageCache,
} from "@/lib/publicCache";
import { canonicalAuthorName } from "@/lib/seo";
import type { Article } from "@/types";
import {
  EDUCATION_TOPICS,
  EDUCATION_TOPIC_PAGE_SIZE,
  educationTopicCounts,
  educationTopicTokenWhere,
  getEducationTopic,
  matchesEducationTopic,
  allEducationTopicTokenWhere,
} from "@/lib/educationTopics";

export type EducationTopicHubProps = {
  topicSlug: string;
  articles: Article[];
  /** All matching stories, not only the ones listed. */
  totalCount: number;
  /** Indexable sibling topics (slug to count) for the topic nav. */
  siblingCounts: Record<string, number>;
};

/** Newest rows that match any education topic token (title and slug only). */
export async function loadEducationTopicRows(take = 3000) {
  return prisma.article.findMany({
    where: {
      AND: [
        englishArticleWhere,
        { slug: listingSlugNotIn() },
        { OR: allEducationTopicTokenWhere() },
      ],
    },
    select: { slug: true, title: true, createdAt: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take,
  });
}

export const getEducationTopicServerSideProps: GetServerSideProps<EducationTopicHubProps> = async (context) => {
  const param = context.params?.topic;
  const topic = getEducationTopic(typeof param === "string" ? param : undefined);
  if (!topic) return { notFound: true };
  if (context.query.page !== undefined) {
    return { redirect: { destination: `/education/${topic.slug}`, permanent: true } };
  }

  const [candidates, tokenRows] = await Promise.all([
    prisma.article.findMany({
      where: {
        AND: [
          englishArticleWhere,
          { slug: listingSlugNotIn() },
          { OR: educationTopicTokenWhere(topic) },
        ],
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 400,
      select: {
        id: true, slug: true, title: true, content: true, mediaUrl: true,
        mediaType: true, readTimeInMinutes: true, category: true,
        customAuthor: true, createdAt: true,
      },
    }),
    loadEducationTopicRows(),
  ]);

  const matching = candidates.filter((row) => matchesEducationTopic(topic, row));
  const articles: Article[] = matching.slice(0, EDUCATION_TOPIC_PAGE_SIZE).map((article) => ({
    id: article.id,
    slug: article.slug,
    title: cleanHubListingTitle(article.title),
    content: listingExcerpt(article.content),
    mediaUrl: article.mediaUrl,
    mediaType: article.mediaType as Article["mediaType"],
    createdAt: article.createdAt.toISOString(),
    authorName: canonicalAuthorName(article.customAuthor || "Dalimss News Desk"),
    authorAvatarUrl: "",
    readTimeInMinutes: article.readTimeInMinutes,
    claps: 0,
    commentsCount: 0,
    category: article.category,
  }));

  const counts = educationTopicCounts(tokenRows);
  const siblingCounts: Record<string, number> = {};
  for (const item of EDUCATION_TOPICS) siblingCounts[item.slug] = counts[item.slug] || 0;

  setEducationTopicPageCache(
    context.req,
    context.res,
    listingHtmlCacheTag(`/education/${topic.slug}`)
  );
  return {
    props: {
      topicSlug: topic.slug,
      articles,
      totalCount: matching.length,
      siblingCounts,
    },
  };
};
