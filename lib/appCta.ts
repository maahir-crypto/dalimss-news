import { articleBreadcrumbCategory } from "@/lib/categories";
import { isSensitiveStory } from "@/lib/partnerRashifal";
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
 * App-box haystack: title, slug words, category and tags. Same fields the
 * Pocket Jyotish hard-news gate reads, kept local so that gate can stay wide.
 */
function appCtaHay(story: AppCtaStory): string {
  const slugText = (story.slug || "").replace(/-/g, " ");
  return [story.title, slugText, story.category, story.tags].filter(Boolean).join(" ");
}

/**
 * Categories that are hard news even when the stored value is a mixed list
 * such as "India, Gurugram, Crime". Civic, transport, travel and weather
 * labels are not enough on their own.
 */
const APP_CTA_EXCLUDED_CATEGORY =
  /^(crime|crimes|criminal|politics|political|police|accident|accidents|disaster|disasters|courts?|tragedy|violence|terror|terrorism|अपराध|राजनीति|आपदा|हादसा|हिंसा|आतंक)$/i;

function categoryExcludesAppCta(category?: string | null): boolean {
  if (!category) return false;
  return category.split(",").some((part) => APP_CTA_EXCLUDED_CATEGORY.test(part.trim()));
}

/**
 * Genuine hard-news signals for the app box. The Pocket Jyotish list also
 * treats civic, infrastructure, trains, railways, metros, cantt, bare
 * "missing" and bare "raid" as hard news. Those tokens hide the box on
 * explainers, entertainment titles and service stories, so they are not
 * used here. Missing-person and police-raid phrasing still excludes.
 */
const APP_CTA_HARD_NEWS_EN =
  /\b(police|cops?|arrest(?:s|ed)?|fir|custody|probe|injur(?:ed|ies|y)|politics?|political|elections?|polls?|bjp|congress|samajwadi|aap|bsp|minister|mla|cm|chief[\s-]minister|courts?|verdict|bail|tribunals?|judges?|litigation|scam|fraud|protests?|clash(?:es)?|missing[\s-]+(?:persons?|people|child(?:ren)?|boys?|girls?|women|woman|men|man|youths?|students?|teens?)|(?:persons?|people|child(?:ren)?|boys?|girls?|women|woman|men|man|youths?|students?|teens?)[\s-]+missing|(?:gone|reported|still)[\s-]+missing|police[\s-]+raids?|raids?[\s-]+(?:by[\s-]+)?police)\b/i;
const APP_CTA_HARD_NEWS_HI =
  /(पुलिस|गिरफ्तार|गिरफ्तारी|लापता|घायल|राजनीति|राजनीतिक|चुनाव|भाजपा|कांग्रेस|सपा|बसपा|मंत्री|विधायक|मुख्यमंत्री|अदालत|कोर्ट|जमानत|न्यायाधिकरण|घोटाला|ठगी|प्रदर्शन|बवाल)/;

/**
 * True when the story is sensitive or genuine hard news, so the app box
 * must stay off. Civic works, train timings, entertainment titles and
 * similar non-hard-news stories return false.
 */
export function isAppCtaExcludedStory(story: AppCtaStory): boolean {
  if (isSensitiveStory(story)) return true;
  if (categoryExcludesAppCta(story.category)) return true;
  const hay = appCtaHay(story);
  return APP_CTA_HARD_NEWS_EN.test(hay) || APP_CTA_HARD_NEWS_HI.test(hay);
}

/**
 * The end-of-story app box. Sensitive stories and genuine hard news (crime,
 * theft, robbery, accident, death, disaster, courts, arrests, police,
 * politics and similar) get none. Civic, transport and keyword false
 * positives still get the box.
 */
export function appCtaForStory(
  story: AppCtaStory,
  content: "article" | "article_mid" = "article"
): AppCta | null {
  if (isAppCtaExcludedStory(story)) return null;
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
