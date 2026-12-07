// When a story belongs to Dalimss News Education.
//
// Education owns the story when the section breadcrumb is already Education,
// or when Education is filed with format sections only (Opinion, Interview,
// Q&A, Guest, Explainer and the same kind of label), or when the story
// carries the Education Voices tag, or when isGuestAuthor matches and
// Education is one of the categories.
//
// A city desk (Varanasi, Gurugram, Purvanchal, including a city slug prefix)
// or a Tech, Auto, Business, World or Startups desk keeps the story.
// "Education, Business" stays with Business. Business is a news desk, not
// a format, so the education band, breadcrumb, title suffix and
// sourceOrganization stay off. The same is true when Business is one of
// several categories, as in "India, Business, Education".

import {
  articleBreadcrumbCategory,
  getCategoriesByDbValue,
  getCategoryByDbValue,
} from "@/lib/categories";
import { isGuestAuthor } from "@/lib/guestAuthor";
import { cityDeskFromSlug } from "@/lib/publicPaths";

export type EducationArticleSignals = {
  category?: string | null;
  slug?: string | null;
  tags?: string | null;
  customAuthor?: string | null;
  authorType?: string | null;
  reportingBasis?: string | null;
  sourcesText?: string | null;
  guest?: boolean | null;
  role?: string | null;
  curatedGuest?: boolean | null;
  curatedStaff?: boolean | null;
};

/** News desks that keep a story out of the education section. */
const OWNING_DESK_SLUGS = new Set([
  "varanasi",
  "gurgaon",
  "purvanchal",
  "technology",
  "automotive",
  "business",
  "world",
]);

/**
 * Desk labels that are not already a category dbValue.
 * "Auto" and "Startups" are checked as whole labels.
 */
const OWNING_DESK_LABELS = new Set([
  "auto",
  "automobile",
  "automobiles",
  "startup",
  "startups",
]);

/** Format sections that can sit beside Education without taking the page. */
const FORMAT_SLUGS = new Set(["opinion", "explainers"]);

const FORMAT_LABELS = new Set([
  "opinion",
  "editorial",
  "explainer",
  "explainers",
  "interview",
  "interviews",
  "q&a",
  "qa",
  "qanda",
  "q and a",
  "guest",
  "guests",
  "column",
  "commentary",
  "analysis",
]);

const EDUCATION_VOICES_RE = /education\s+voices/i;

function signalsFrom(
  categoryOrSignals: string | EducationArticleSignals | null | undefined,
  slug?: string | null
): EducationArticleSignals {
  if (categoryOrSignals !== null && typeof categoryOrSignals === "object") {
    return categoryOrSignals;
  }
  return { category: categoryOrSignals, slug };
}

function labelKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s*&\s*/g, "&")
    .replace(/-/g, "")
    .replace(/\s+/g, " ");
}

function categoryLabels(category: string | null | undefined): string[] {
  if (!category) return [];
  return category
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function hasEducationCategory(category: string | null | undefined): boolean {
  return getCategoriesByDbValue(category).some(
    (item) => item.slug === "education"
  );
}

function owningDeskPresent(
  category: string | null | undefined,
  slug?: string | null
): boolean {
  if (cityDeskFromSlug(slug)) return true;
  for (const label of categoryLabels(category)) {
    const resolved = getCategoryByDbValue(label);
    if (resolved && OWNING_DESK_SLUGS.has(resolved.slug)) return true;
    if (OWNING_DESK_LABELS.has(labelKey(label))) return true;
  }
  return false;
}

function formatLabel(label: string): boolean {
  const key = labelKey(label);
  if (key === "education" || FORMAT_LABELS.has(key)) return true;
  const resolved = getCategoryByDbValue(label);
  return Boolean(
    resolved &&
      (resolved.slug === "education" || FORMAT_SLUGS.has(resolved.slug))
  );
}

/** Education plus only Opinion, Interview, Q&A, Guest, Explainer or the same kind of label. */
function educationWithFormatSections(
  category: string | null | undefined
): boolean {
  const labels = categoryLabels(category);
  if (!hasEducationCategory(category) || labels.length === 0) return false;
  return labels.every(formatLabel);
}

function hasEducationVoices(
  category: string | null | undefined,
  tags: string | null | undefined
): boolean {
  return EDUCATION_VOICES_RE.test(`${category || ""}\n${tags || ""}`);
}

export function isEducationPrimaryArticle(
  categoryOrSignals: string | EducationArticleSignals | null | undefined,
  slug?: string | null
): boolean {
  const story = signalsFrom(categoryOrSignals, slug);
  if (owningDeskPresent(story.category, story.slug)) return false;
  if (articleBreadcrumbCategory(story.category, story.slug)?.slug === "education") {
    return true;
  }
  if (educationWithFormatSections(story.category)) return true;
  if (hasEducationVoices(story.category, story.tags)) return true;
  if (!hasEducationCategory(story.category)) return false;
  return isGuestAuthor({
    customAuthor: story.customAuthor,
    authorType: story.authorType,
    category: story.category,
    tags: story.tags,
    reportingBasis: story.reportingBasis,
    sourcesText: story.sourcesText,
    guest: story.guest,
    role: story.role,
    curatedGuest: story.curatedGuest,
    curatedStaff: story.curatedStaff,
  });
}
