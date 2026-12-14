import { articleBreadcrumbCategory } from "@/lib/categories";
import { isHardNewsStory } from "@/lib/partnerRashifal";
import { isPurvanchalArticle } from "@/lib/purvanchal";

export const APP_PACKAGE = "com.dalimss.dalimss_news";
export const APP_PLAY_LISTING_URL = `https://play.google.com/store/apps/details?id=${APP_PACKAGE}`;
export const APP_WEB_URL = "https://app.dalimss.news";
/** iPhone and iPad app, live on the App Store since 12 Dec 2026 (bundle com.dalimss.news). */
export const APP_STORE_LISTING_URL =
  "https://apps.apple.com/in/app/dalimss-news/id6846127204";

export type AppLinkMedium = "banner" | "inline" | "footer";
export type AppCtaCity = "varanasi" | "gurgaon" | "purvanchal" | "generic";
export type AppCtaLang = "en" | "hi";

/**
 * Play link with an install referrer. utm_source is "dalimss_news" for the
 * story boxes (same source Pocket Jyotish used), "website" for the older links.
 * The campaign slug follows the app's district slug (varanasi, gurgaon).
 */
export const APP_UTM_SOURCE_STORY = "dalimss_news";

export function appPlayUrl(opts: {
  medium: AppLinkMedium;
  campaign: string;
  content: string;
  source?: string;
}): string {
  const referrer = [
    `utm_source=${opts.source ?? "website"}`,
    `utm_medium=${opts.medium}`,
    `utm_campaign=${opts.campaign}_launch`,
    `utm_content=${opts.content}`,
  ].join("&");
  return `${APP_PLAY_LISTING_URL}&referrer=${encodeURIComponent(referrer)}`;
}

/**
 * App Store link for the story boxes. Apple does not read install referrers,
 * so the same UTM values as the Play link ride on the URL as query params.
 */
export function appStoreUrl(opts: {
  medium: AppLinkMedium;
  campaign: string;
  content: string;
  source?: string;
}): string {
  const query = [
    `utm_source=${opts.source ?? "website"}`,
    `utm_medium=${opts.medium}`,
    `utm_campaign=${opts.campaign}_launch`,
    `utm_content=${opts.content}`,
  ].join("&");
  return `${APP_STORE_LISTING_URL}?${query}`;
}

const CITY_NAME: Record<AppCtaCity, Record<AppCtaLang, string>> = {
  varanasi: { en: "Varanasi", hi: "वाराणसी" },
  gurgaon: { en: "Gurugram", hi: "गुरुग्राम" },
  purvanchal: { en: "Purvanchal", hi: "पूर्वांचल" },
  generic: { en: "", hi: "" },
};

export function appCtaCopy(city: AppCtaCity, lang: AppCtaLang): string {
  const name = CITY_NAME[city][lang];
  if (lang === "hi") {
    return name
      ? `${name} की खबरें 60 शब्दों में, सोर्स के साथ। फ्री ऐप, Android और iPhone पर।`
      : "खबरें 60 शब्दों में, सोर्स के साथ। फ्री ऐप, Android और iPhone पर।";
  }
  return name
    ? `${name} news in 60 words, with sources. Free app for Android and iPhone.`
    : "News in 60 words, with sources. Free app for Android and iPhone.";
}

export const APP_CTA_BUTTON: Record<AppCtaLang, string> = {
  en: "Get it on Google Play",
  hi: "Google Play पर पाएं",
};

export const APP_CTA_IOS_BUTTON: Record<AppCtaLang, string> = {
  en: "Download on the App Store",
  hi: "App Store से डाउनलोड करें",
};

export const APP_CTA_LABEL: Record<AppCtaLang, string> = {
  en: "Dalimss News app",
  hi: "Dalimss News ऐप",
};

export type AppCtaStory = {
  title?: string | null;
  slug?: string | null;
  category?: string | null;
  tags?: string | null;
  language?: string | null;
};

export function appCtaCity(story: AppCtaStory): AppCtaCity {
  if (isPurvanchalArticle(story)) return "purvanchal";
  const slug = articleBreadcrumbCategory(story.category, story.slug)?.slug;
  if (slug === "varanasi") return "varanasi";
  if (slug === "gurgaon") return "gurgaon";
  return "generic";
}

export type AppCta = {
  city: AppCtaCity;
  lang: AppCtaLang;
  text: string;
  button: string;
  label: string;
  href: string;
  iosButton: string;
  iosHref: string;
};

/**
 * The end-of-story app box. Hard news and sensitive stories (crime, accident,
 * death, politics, courts, civic hard news and the rest of the Pocket Jyotish
 * keyword lists) get none.
 */
export function appCtaForStory(
  story: AppCtaStory,
  content: "article" | "article_mid" = "article"
): AppCta | null {
  if (isHardNewsStory(story)) return null;
  const lang: AppCtaLang = story.language === "hi" ? "hi" : "en";
  const city = appCtaCity(story);
  return {
    city,
    lang,
    text: appCtaCopy(city, lang),
    button: APP_CTA_BUTTON[lang],
    label: APP_CTA_LABEL[lang],
    iosButton: APP_CTA_IOS_BUTTON[lang],
    iosHref: appStoreUrl({
      medium: "inline",
      campaign: city === "generic" ? "india" : city,
      content,
      source: APP_UTM_SOURCE_STORY,
    }),
    href: appPlayUrl({
      medium: "inline",
      campaign: city === "generic" ? "india" : city,
      content,
      source: APP_UTM_SOURCE_STORY,
    }),
  };
}

export type AppCtaSlot = "before-related" | "after-related" | null;

/**
 * Where the box goes. Latest Stories (a content block) must sit between the
 * below-article ad and the box, so without it the box waits for the related
 * block. A Partner unit that already owns the before-related spot keeps it.
 */
export function appCtaPlacement(opts: {
  hasLatestStories: boolean;
  hasRelatedBlock: boolean;
  partnerBeforeRelated?: boolean;
}): AppCtaSlot {
  if (opts.hasLatestStories && !opts.partnerBeforeRelated) return "before-related";
  if (opts.hasRelatedBlock) return "after-related";
  return null;
}

/**
 * Hub link to the app landing page for a city. The app site captures the UTM
 * values and carries them to its Play button. Returns null for hubs that have
 * no app page yet.
 */
export function appHubLink(hubSlug: string): { href: string; text: string; label: string } | null {
  const map: Record<string, { path: string; campaign: string; city: string }> = {
    varanasi: { path: "varanasi", campaign: "varanasi", city: "Varanasi" },
    gurugram: { path: "gurugram", campaign: "gurgaon", city: "Gurugram" },
  };
  const entry = map[hubSlug];
  if (!entry) return null;
  const query = [
    "utm_source=website",
    "utm_medium=banner",
    `utm_campaign=${entry.campaign}_launch`,
    "utm_content=hub",
  ].join("&");
  return {
    href: `${APP_WEB_URL}/${entry.path}?${query}`,
    text: appCtaCopy(entry.campaign === "gurgaon" ? "gurgaon" : "varanasi", "en"),
    label: `Get the ${entry.city} news app`,
  };
}
