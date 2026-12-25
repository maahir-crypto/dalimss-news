import { listingExcerpt } from "@/lib/pagination";
import { cleanHubListingTitle } from "@/lib/listingTitle";
import { canonicalAuthorName } from "@/lib/seo";
import type { Article } from "@/types";

type ListingRow = {
  id: number;
  slug: string;
  title: string;
  content: string | null;
  mediaUrl: string | null;
  mediaType: string | null;
  readTimeInMinutes: number;
  category: string | null;
  customAuthor: string | null;
  createdAt: Date;
  language?: string | null;
};

/** Card fields only. Full article HTML stays off listing payloads. */
export function toListingArticle(
  article: ListingRow,
  opts?: { cleanTitle?: boolean; excerptLength?: number }
): Article {
  return {
    id: article.id,
    slug: article.slug,
    title: opts?.cleanTitle ? cleanHubListingTitle(article.title) : article.title,
    content: listingExcerpt(article.content, opts?.excerptLength ?? 180),
    mediaUrl: article.mediaUrl,
    mediaType: article.mediaType as Article["mediaType"],
    createdAt: article.createdAt.toISOString(),
    authorName: canonicalAuthorName(
      article.customAuthor || "Dalimss News Desk"
    ),
    authorAvatarUrl: "",
    readTimeInMinutes: article.readTimeInMinutes,
    claps: 0,
    commentsCount: 0,
    category: article.category,
    language: article.language,
  };
}
