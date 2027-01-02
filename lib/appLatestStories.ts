import prisma from "./prisma";
import { englishArticleWhere } from "./articleLanguage";
import { listingSlugNotIn } from "./listingExclusions";

export type AppLatestStory = { slug: string; title: string; createdAt: string };

/** One bounded metadata query. Do not send article bodies or run archive counts. */
export async function loadAppLatestStories(): Promise<AppLatestStory[]> {
  const rows = await prisma.article.findMany({
    where: { AND: [englishArticleWhere, { slug: listingSlugNotIn() }] },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 6,
    select: { slug: true, title: true, createdAt: true },
  });
  return rows.map((row) => ({ slug: row.slug, title: row.title, createdAt: row.createdAt.toISOString() }));
}
