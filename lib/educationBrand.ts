// Dalimss News Education is a section brand inside Dalimss News.
// Which stories belong to the section is decided in educationPrimary.ts.

import {
  articleBreadcrumbCategory,
  getCategoriesByDbValue,
  type Category,
} from "@/lib/categories";
import {
  ORGANIZATION_ID,
  SITE_NAME,
  SITE_URL,
  absoluteImageUrl,
  trimTitleAtWordBoundary,
} from "@/lib/seo";
import { FEATURED_IMAGE_HEIGHT, FEATURED_IMAGE_WIDTH } from "@/lib/featuredImageSize";

export const DNE_NAME = "Dalimss News Education";
/** Shorter document-title suffix so Education titles stay closer to SERP length. */
export const DNE_TITLE_NAME = "Dalimss Education";
export const DNE_SHORT_NAME = "DN Education";
export const DNE_PATH = "/category/education";
export const DNE_URL = `${SITE_URL}${DNE_PATH}`;
export const DNE_ORGANIZATION_ID = `${DNE_URL}#organization`;

/** Fixed band height. The logo box does not depend on image load. */
export const DNE_BAND_HEIGHT = 88;

/** CSS pixel size. The file is twice this so it stays sharp on high density screens. */
export const DNE_LOGO_WIDTH = 161;
export const DNE_LOGO_HEIGHT = 72;
export const DNE_LOGO_FILE_WIDTH = 322;
export const DNE_LOGO_FILE_HEIGHT = 144;

export const DNE_LOGO_PNG = "/brand/dne-logo.png";
export const DNE_LOGO_WEBP = "/brand/dne-logo.webp";

export const DNE_ICON_SIZE = 256;
export const DNE_ICON_PATH = "/brand/dne-icon.png";
export const DNE_ICON_URL = `${SITE_URL}${DNE_ICON_PATH}`;

export const DNE_OG_WIDTH = 1200;
export const DNE_OG_HEIGHT = 630;
export const DNE_OG_PATH = "/brand/dne-og.png";
export const DNE_OG_IMAGE = `${SITE_URL}${DNE_OG_PATH}`;

/**
 * Headline budget matches the site's 60-character document titles.
 * The education suffix is kept whole, so a long title can run past 60.
 */
export const EDUCATION_TITLE_MAX = 80;

const TITLE_SUFFIX = ` | ${DNE_TITLE_NAME}`;
const BRAND_SUFFIXES = [DNE_NAME, DNE_TITLE_NAME, "Dalimss News"];

const EDUCATION_HUB_PATHS = ["/education-voices", "/education-rankings"];

function cleanPath(path: string): string {
  const withoutQuery = path.split("?")[0].split("#")[0];
  return withoutQuery.replace(/\/+$/, "") || "/";
}

/** Category hub, plus education subpages such as voices and rankings. */
export function isEducationHubPath(path: string | null | undefined): boolean {
  if (!path) return false;
  const clean = cleanPath(path);
  if (clean === DNE_PATH) return true;
  // Exam and board topic hubs such as /education/cbse (not the RSS feed).
  if (/^\/education\/[a-z0-9-]+$/.test(clean)) return true;
  return EDUCATION_HUB_PATHS.some(
    (hub) => clean === hub || clean.startsWith(`${hub}/`)
  );
}

function stripBrandSuffix(value: string): string {
  let text = value.replace(/\s+/g, " ").trim();
  let removed = true;
  while (removed) {
    removed = false;
    for (const suffix of BRAND_SUFFIXES) {
      const marker = ` | ${suffix}`;
      if (text === suffix || text === `| ${suffix}`) {
        text = "";
        removed = true;
        break;
      }
      if (text.endsWith(marker)) {
        text = text.slice(0, -marker.length).trim();
        removed = true;
        break;
      }
    }
  }
  return text;
}

/**
 * Document title for an education hub or education article.
 * Keeps the keyword lead, swaps a trailing "| Dalimss News", and cuts on a
 * word boundary when the lead plus the education suffix would pass 80 characters.
 */
export function educationDocumentTitle(lead: string): string {
  const headline = stripBrandSuffix(lead);
  if (!headline) return DNE_TITLE_NAME;
  const full = `${headline}${TITLE_SUFFIX}`;
  if (full.length <= EDUCATION_TITLE_MAX) return full;
  const room = EDUCATION_TITLE_MAX - TITLE_SUFFIX.length;
  return `${trimTitleAtWordBoundary(headline, room)}${TITLE_SUFFIX}`;
}

/** Article kicker and breadcrumb. The brand name stays in English. */
export function educationKickerLabel(
  category: Pick<Category, "slug" | "name" | "nameHi">,
  hindi: boolean
): string {
  if (category.slug === "education") return DNE_NAME;
  if (hindi && category.nameHi) return category.nameHi;
  return category.name;
}

/**
 * Card label. Education uses the short name where the line is narrow.
 * When Education owns the story, that short name replaces the first tag.
 */
export function relatedStoryCategoryLabel(
  category: string | null | undefined,
  slug: string | null | undefined,
  hindi: boolean
): string {
  const categories = getCategoriesByDbValue(category);
  const primary = articleBreadcrumbCategory(category, slug);
  const listed = categories[0];
  if (primary?.slug === "education" || listed?.slug === "education") {
    return DNE_SHORT_NAME;
  }
  if (!listed) return (category || "").trim();
  if (hindi && listed.nameHi) return listed.nameHi;
  return listed.name;
}

export type ArticleShareImage = {
  url: string;
  width: number;
  height: number;
  fallback: boolean;
};

/**
 * Story art when present. Education stories without an image use the section card.
 * Pass educationPrimary from isEducationPrimaryArticle so Opinion and Voices
 * pieces are included. When the flag is omitted, only a breadcrumb of
 * Education selects the card.
 */
export function articleShareImage(input: {
  mediaUrl?: string | null;
  category?: string | null;
  slug?: string | null;
  educationPrimary?: boolean;
}): ArticleShareImage {
  const education =
    typeof input.educationPrimary === "boolean"
      ? input.educationPrimary
      : articleBreadcrumbCategory(input.category, input.slug)?.slug === "education";
  if (input.mediaUrl) {
    return {
      url: absoluteImageUrl(input.mediaUrl),
      width: FEATURED_IMAGE_WIDTH,
      height: FEATURED_IMAGE_HEIGHT,
      fallback: false,
    };
  }
  if (education) {
    return {
      url: DNE_OG_IMAGE,
      width: DNE_OG_WIDTH,
      height: DNE_OG_HEIGHT,
      fallback: true,
    };
  }
  return {
    url: absoluteImageUrl(null),
    width: 1200,
    height: 675,
    fallback: false,
  };
}

/**
 * Reference used on NewsArticle.sourceOrganization. Publisher stays Dalimss News.
 * Pass educationPrimary from isEducationPrimaryArticle for Voices and guest pieces.
 */
export function educationSourceOrganization(
  category: string | null | undefined,
  slug?: string | null,
  educationPrimary?: boolean
) {
  const education =
    typeof educationPrimary === "boolean"
      ? educationPrimary
      : articleBreadcrumbCategory(category, slug)?.slug === "education";
  if (!education) return null;
  return {
    "@type": "Organization" as const,
    "@id": DNE_ORGANIZATION_ID,
    name: DNE_NAME,
    url: DNE_URL,
  };
}

/** Section organization. Separate from the site-wide Dalimss News node. */
export function dalimssNewsEducationOrganization() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization" as const,
    "@id": DNE_ORGANIZATION_ID,
    name: DNE_NAME,
    url: DNE_URL,
    logo: {
      "@type": "ImageObject" as const,
      url: DNE_ICON_URL,
      width: DNE_ICON_SIZE,
      height: DNE_ICON_SIZE,
    },
    parentOrganization: {
      "@type": "NewsMediaOrganization" as const,
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
    },
  };
}
