/**
 * Old daily price-list pages from before the 24 Nov 2026 pivot.
 * Current product price guides stay indexable. Live news stays indexable.
 */

export const LEGACY_PRICE_LIST_CUTOFF_MS = Date.parse("2026-11-24T00:00:00+05:30");

export type LegacyPriceListFields = {
  slug?: string | null;
  title?: string | null;
  createdAt?: string | Date | null;
  content?: string | null;
};

/** Genuine WordPress duplicate hashes include a letter. Trailing prices do not. */
const WORDPRESS_SUFFIX = /-(?=[a-z0-9]{6}$)(?=[a-z0-9]*[a-z])[a-z0-9]{6}$/;
const PRICE_LIST_SLUG = /(?:^|-)price-list(?:-|$)/;
const PRICE_LIST_TITLE = /\b(?:daily\s+)?price list\b|\brate list\b/i;

function createdMs(value: string | Date | null | undefined): number | null {
  if (!value) return null;
  const ms = value instanceof Date ? value.getTime() : Date.parse(value);
  return Number.isFinite(ms) ? ms : null;
}

function wordCount(content: string | null | undefined): number {
  if (!content) return 0;
  return content
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean).length;
}

function isWordpressSlug(slug: string): boolean {
  if (/2026$/.test(slug)) return false;
  return WORDPRESS_SUFFIX.test(slug);
}

/**
 * True only for thin pre-pivot daily price-list URLs.
 * A current product guide, a dated gold-rate news story, or a city story
 * returns false.
 */
export function isLegacyDailyPriceList(article: LegacyPriceListFields): boolean {
  const slug = (article.slug || "").toLowerCase();
  const title = article.title || "";
  if (!slug) return false;

  const published = createdMs(article.createdAt);
  if (published === null || published >= LEGACY_PRICE_LIST_CUTOFF_MS) return false;

  const priceList =
    PRICE_LIST_SLUG.test(slug) || PRICE_LIST_TITLE.test(title);
  if (!priceList) return false;

  const dailyToday = /\btoday\b/i.test(`${slug.replace(/-/g, " ")} ${title}`);
  const wordpress = isWordpressSlug(slug);
  if (!dailyToday && !wordpress) return false;

  // Missing content is not evidence of a thin page. Sitemap and article
  // callers must pass the body before a noindex decision can be made.
  if (article.content == null) return false;
  if (wordCount(article.content) >= 400) return false;
  return true;
}

export const LEGACY_PRICE_LIST_ROBOTS = "noindex, follow";
