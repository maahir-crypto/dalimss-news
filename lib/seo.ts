// lib/seo.ts
// SEO helper functions

import { decodeEntities } from "@/lib/decodeEntities";

export const SITE_URL = "https://dalimss.news";
export const SITE_NAME = "Dalimss News";
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const DEFAULT_OG_IMAGE = `${SITE_URL}/logo.png`;

export const ARTICLE_SLUG_REDIRECTS: Record<string, string> = {
  "what-is-artificial-intelligence-ai":
    "vda-cracks-down-on-illegal-constructions-in-zone-4-multiple-buildings-sealed",
};

const AUTHOR_NAME_CORRECTIONS: Record<string, string> = {
  "dalimss news desk": "Dalimss News Desk",
  "dalimss news desks": "Dalimss News Desk",
  "dalimss news education desk": "Dalimss News Education Desk",
  "maahr madhok": "Maahir Madhok",
  "saura yadav": "Saurav Yadav",
  "pankaj yadav": "Pankaj Yadav",
  "rudraksh sehgal": "Aditya Rudraksh Sehgal",
  // 8 Dec 2026 (Maahir): these journalists have left. Their stories now show
  // the Dalimss News Desk byline at render time. Stored bylines are not
  // modified, slugs and dates are untouched, and old author URLs 308 to
  // /author/dalimss-news-desk. Real guest contributors are not listed here.
  ...Object.fromEntries(
    [
      "harsh mehra",
      "sumit arora",
      "kiara kapoor",
      "anahita desai",
      "sushant gaurav",
      "sushant gauarav",
      "sushant",
      "pooja kapoor",
      "aishwarya jaiswal",
      "siddharth srivastava",
      "siddhart srivastava",
      "sidharth srivastava",
      "priyanka kapoor",
      "priyanak kapoor",
      "shivam iyer",
      "shivam",
      "ahaan sharma",
      "khushi singh",
      "singham singh",
      "surbhi singh",
      "ajay singh",
      "akash singh",
      "gaurav singh",
      "pranav rari",
      "priya kapoor",
      "sandeep pathak",
      "sanjay singh",
      "sanjeev singh",
      "shambhavi jaiswal",
      "sonal sharma",
      "sanya kapoor",
      "sanya kapoor, technology correspondent, dalimss news",
      "sanya kapoor technology correspondent dalimss news",
    ].map((name) => [name, "Dalimss News Desk"])
  ),
};

/**
 * Author slugs shown on /authors. Other real bylines keep their own
 * /author/<slug> page and are omitted from this index.
 */
export const INDEX_AUTHOR_SLUGS = new Set([
  "jhinuk-barman",
  "appurva-singh",
  "pankaj-yadav",
  "tanishka-upadhyay",
  "saurav-yadav",
  "aditya-rudraksh-sehgal",
  "ansh-sisodia",
  "ajay-verma",
  "riya-singh",
  "sonu-kumar",
  "saisa-khandelwal",
  "anamika-pandey",
  "fizaa-madhok",
]);

function authorLookupKey(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

function knownAuthorSpelling(name: string): string | undefined {
  const key = authorLookupKey(name);
  if (!key) return undefined;
  const corrected = AUTHOR_NAME_CORRECTIONS[key];
  if (corrected) return corrected;
  return Object.values(AUTHOR_NAME_CORRECTIONS).find(
    (correctedName) => authorLookupKey(correctedName) === key
  );
}

export function canonicalAuthorName(name: string): string {
  const normalizedName = name.trim().replace(/\s+/g, " ");
  return knownAuthorSpelling(normalizedName) || normalizedName;
}

export function authorNameVariants(name: string): string[] {
  const canonicalName = canonicalAuthorName(name);
  const canonicalKey = canonicalName.toLowerCase();
  const aliases = Object.entries(AUTHOR_NAME_CORRECTIONS)
    .filter(([, correctedName]) => correctedName.toLowerCase() === canonicalKey)
    .map(([alias]) =>
      alias.replace(/\b\w/g, (character) => character.toUpperCase())
    );

  return Array.from(new Set([canonicalName, ...aliases]));
}

const NEWSROOM_BYLINE_WORDS = new Set([
  "the",
  "dalimss",
  "news",
  "new",
  "desk",
  "desks",
  "editorial",
  "team",
  "staff",
  "reporter",
  "writer",
  "writers",
  "admin",
  "administrator",
  "newsroom",
  "bureau",
]);

/**
 * True for an empty byline or an organisation label such as Dalimss News,
 * Dalimss Editorial Team, a desk, staff, or admin. Named reporters stay false.
 */
export function isNewsroomByline(name: string | null | undefined): boolean {
  const normalized = canonicalAuthorName(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return true;

  const tokens = normalized.split(" ");
  if (tokens.every((token) => NEWSROOM_BYLINE_WORDS.has(token))) return true;

  if (
    tokens.some(
      (token) =>
        token === "admin" ||
        token === "administrator" ||
        token === "staff" ||
        token === "newsroom"
    )
  ) {
    return true;
  }

  const lastToken = tokens[tokens.length - 1];
  if (lastToken === "desk" || lastToken === "desks") {
    const topical = tokens.filter((token) => !NEWSROOM_BYLINE_WORDS.has(token));
    if (topical.length <= 2 && tokens.length <= 6) return true;
  }

  return false;
}

export function canonicalArticleSlug(slug: string): string {
  return ARTICLE_SLUG_REDIRECTS[slug] || slug;
}

/**
 * Generate a URL-safe slug from an author name
 */
export function authorSlug(name: string): string {
  return canonicalAuthorName(name)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // Remove special chars
    .replace(/\s+/g, "-") // Spaces to hyphens
    .replace(/-+/g, "-") // Collapse multiple hyphens
    .replace(/(^-|-$)/g, ""); // Trim hyphens
}

/**
 * Strip HTML tags and Markdown formatting from content.
 */
export function toPlainText(content: string): string {
  return decodeEntities(
    content
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, " $1 ")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, " $1 ")
      .replace(/<[^>]*>/g, " ")
  )
    .replace(/[#*`_~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Strip HTML tags and Markdown formatting from content
 * to produce a clean text string for meta descriptions
 */
export function stripForMeta(content: string, maxLength = 160): string {
  const plainText = toPlainText(content);

  if (plainText.length <= maxLength) return plainText;

  return `${plainText.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

/**
 * Document title of at most `maxLength` characters.
 * Cuts on a space so a word is not split, and does not add an ellipsis.
 * After a cut, dangling English function words, Hindi postpositions and
 * colour/alert modifiers are removed so a title is not left mid-phrase
 * (for example "at Varanasi" or "पीली" when the headline continues).
 */
const DANGLING_TITLE_WORDS = [
  "from", "to", "and", "or", "of", "for", "vs", "with", "in", "at", "the", "a",
  "on", "by", "as", "after", "near", "amid", "into", "over", "under",
  "who", "whose", "its", "his", "her", "their",
  "via", "than", "onto", "upon", "about", "across", "against", "among",
  "between", "during", "without", "within", "through", "toward", "towards",
];

const DANGLING_HINDI_WORDS = new Set([
  "का", "की", "के", "को", "से", "में", "पर", "और", "या", "तक", "लिए",
  "वाला", "वाली", "वाले", "द्वारा", "बिना", "साथ",
  "पीली", "पीला", "पीले", "नारंगी", "लाल", "हरी", "हरा", "हरे",
  "नीली", "नीला", "नीले", "भारी", "घना", "घनी", "घने", "तेज",
  "हल्का", "हल्की", "मध्यम", "नया", "नई", "नए", "बड़ा", "बड़ी", "बड़े",
  "छोटा", "छोटी", "छोटे", "पुराना", "पुरानी", "अगला", "अगली", "अगले",
]);

function bareTitleWord(word: string): string {
  return word.toLowerCase().replace(/[,:;।!?]+$/g, "");
}

function stripDanglingTitleWords(
  value: string,
  originalContinued: boolean
): { text: string; strippedPossessive: boolean; droppedWords: boolean } {
  const words = value.split(" ").filter(Boolean);
  let strippedPossessive = false;
  let droppedWords = false;

  while (words.length > 1) {
    const last = words[words.length - 1];
    const bare = bareTitleWord(last);
    if (
      DANGLING_TITLE_WORDS.indexOf(bare) !== -1 ||
      DANGLING_HINDI_WORDS.has(bare) ||
      DANGLING_HINDI_WORDS.has(last.replace(/[,:;।!?]+$/g, ""))
    ) {
      words.pop();
      droppedWords = true;
      continue;
    }
    if (originalContinued && /^\d+$/.test(bare)) {
      words.pop();
      droppedWords = true;
      continue;
    }
    // Drop a possessive left hanging at the cut, e.g. "Varanasi's".
    if (/['\u2019]s$/i.test(bare)) {
      const withoutPossessive = last.replace(/['\u2019]s([,:;]*)$/i, "$1");
      if (withoutPossessive && withoutPossessive !== last) {
        words[words.length - 1] = withoutPossessive;
        strippedPossessive = true;
        droppedWords = true;
        continue;
      }
    }
    break;
  }

  // "at Varanasi's Temple" cut after the possessive leaves "at Varanasi".
  // Drop the leftover place and its preposition so the title is not mid-phrase.
  if (strippedPossessive && originalContinued && words.length > 2) {
    const previous = bareTitleWord(words[words.length - 2] || "");
    if (DANGLING_TITLE_WORDS.indexOf(previous) !== -1) {
      words.pop();
      words.pop();
      droppedWords = true;
    }
  }

  const text = words.join(" ").replace(/[,:;।]+$/g, "").trim();
  return { text: text || value, strippedPossessive, droppedWords };
}

export function trimTitleAtWordBoundary(value: string, maxLength = 60): string {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= maxLength) return text;

  const windowText = text.slice(0, maxLength);
  const boundary =
    text.charAt(maxLength) === " " ? maxLength : windowText.lastIndexOf(" ");
  const cut = (boundary > 0 ? text.slice(0, boundary) : windowText).trim();
  const withoutMark = cut.replace(/(?:\u2026|\.\.\.)+$/, "").trim();
  const result = withoutMark || cut;
  const originalContinued = text.length > result.length;
  return stripDanglingTitleWords(result, originalContinued).text;
}

/** Keep moderately long headlines intact in search titles, dropping only the brand. */
export function articleDocumentTitle(title: string, includeBrand: boolean): string {
  const text = title.replace(/\s+/g, " ").trim();
  const branded = includeBrand ? text + " | " + SITE_NAME : text;
  if (branded.length <= 60) return branded;
  if (text.length <= 75) return text;
  return trimTitleAtWordBoundary(text, 70);
}

function normalizeTitleForCompare(value: string): string {
  return decodeEntities(value)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/(\u2026|\.\.\.)\s*$/, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** True when the meta title is empty or just a truncated copy of the headline. */
export function metaTitleIsTruncatedHeadline(
  metaTitle: string | null | undefined,
  headline: string
): boolean {
  if (!metaTitle?.trim()) return true;
  const meta = normalizeTitleForCompare(metaTitle);
  const full = normalizeTitleForCompare(headline);
  return meta.length > 0 && full.startsWith(meta);
}

/**
 * BreadcrumbList name for the article itself.
 * Uses the full meta title when that title is not a cut-down headline,
 * and otherwise the full headline. Does not append "...".
 */
export function articleBreadcrumbName(
  metaTitle: string | null | undefined,
  headline: string
): string {
  const fullHeadline = decodeEntities(headline).replace(/\s+/g, " ").trim();
  const meta = decodeEntities(metaTitle || "").replace(/\s+/g, " ").trim();
  if (!meta || metaTitleIsTruncatedHeadline(meta, fullHeadline)) {
    return fullHeadline;
  }
  return meta;
}

/** Top-level BreadcrumbList name for the three city hubs. */
export const HUB_BREADCRUMB_LIST_NAMES: Record<string, string> = {
  "/varanasi-news": "Varanasi News breadcrumb",
  "/gurugram-news": "Gurugram News breadcrumb",
  "/purvanchal-news": "Purvanchal News breadcrumb",
};

/**
 * BreadcrumbList JSON-LD. `listName` is the list's own name.
 * Item names are unchanged.
 */
export function breadcrumbListJsonLd(
  items: readonly { name: string; href: string }[],
  listName?: string | null
) {
  const name = listName?.trim();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList" as const,
    ...(name ? { name } : {}),
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem" as const,
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.href}`,
    })),
  };
}

const TRAILING_PUNCTUATION = /[\s.!?।,;:…"'“”‘’()[\]-]+$/;

function usesDevanagariSentences(text: string): boolean {
  const devanagari = text.match(/[\u0900-\u097F]/g)?.length ?? 0;
  const latin = text.match(/[A-Za-z]/g)?.length ?? 0;
  return devanagari > 0 && devanagari >= latin;
}

function finishMetaDescription(fragment: string, devanagari: boolean): string {
  const trimmed = fragment.replace(TRAILING_PUNCTUATION, "").trim();
  if (!trimmed) return "";
  return `${trimmed}${devanagari ? "।" : "."}`;
}

/**
 * Last sentence boundary inside `windowText` that begins at index 80 or later.
 * English boundaries are ". ", "? ", and "! ". Devanagari uses the danda.
 * Returns the index of the boundary marker, or -1.
 */
function lastSentenceBoundary(windowText: string, devanagari: boolean): number {
  if (devanagari) {
    let boundary = -1;
    for (let index = 80; index < windowText.length; index += 1) {
      if (windowText[index] === "।") boundary = index;
    }
    return boundary;
  }

  let boundary = -1;
  for (const marker of [". ", "? ", "! "]) {
    let from = 80;
    while (from < windowText.length) {
      const index = windowText.indexOf(marker, from);
      if (index === -1) break;
      if (index >= 80) boundary = Math.max(boundary, index);
      from = index + marker.length;
    }
  }
  return boundary;
}

function cutAtLastWord(windowText: string): string {
  const space = windowText.lastIndexOf(" ");
  if (space <= 0) return windowText;
  return windowText.slice(0, space);
}

/**
 * Search-result description. Short text is returned unchanged.
 * Longer text is cut at the last sentence end after character 80 inside the
 * window, otherwise at the last word boundary, then closed with a full stop
 * (or a danda for Devanagari).
 */
export function metaDescription(text: string, max = 155): string {
  const collapsed = text.replace(/\s+/g, " ").trim();
  const hadEllipsis = /(?:…|\.\.\.)\s*$/.test(collapsed);
  const source = hadEllipsis
    ? collapsed.replace(/(?:…|\.\.\.)\s*$/, "").trim()
    : collapsed;

  if (!source) return "";

  const devanagari = usesDevanagariSentences(source);
  if (!hadEllipsis && source.length <= max) return source;
  if (hadEllipsis && source.length <= max && /[.!?।]$/.test(source)) {
    return source;
  }

  const windowText = source.slice(0, max);
  const boundary = lastSentenceBoundary(windowText, devanagari);
  if (boundary >= 80) {
    return finishMetaDescription(windowText.slice(0, boundary), devanagari);
  }
  const fragment = cutAtLastWord(windowText);
  const words = fragment.split(" ");
  const dangling = new Set([
    ...DANGLING_TITLE_WORDS, "an", "is", "are", "was", "were", "has", "have",
    "had", "that", "which", "their", "but", "because", "if", "while", "as",
    "its", "at", "का", "की", "के", "को", "में", "पर", "से", "और", "या", "ने",
  ]);
  while (words.length > 3) {
    const last = words[words.length - 1].toLowerCase().replace(/[,;:]+$/, "");
    if (!dangling.has(last)) break;
    words.pop();
  }
  return finishMetaDescription(words.join(" "), devanagari);
}

/** Prefer an editor-written SEO description, then fall back to the body. */
export function articleMetaDescription(article: {
  metaDescription?: string | null;
  excerpt?: string | null;
  content?: string | null;
}): string {
  const explicit = toPlainText(article.metaDescription || "");
  const source =
    explicit ||
    toPlainText(article.excerpt || "") ||
    toPlainText(article.content || "");
  // Legacy datelines used a long dash between the city and the first sentence.
  return metaDescription(source.replace(/^([A-Z][A-Z .'-]{1,30}?)\s+[\u2013\u2014]\s+/, "$1: "));
}

/** An edit counts only when updatedAt is more than two hours after publication. */
export const ARTICLE_UPDATE_THRESHOLD_MS = 2 * 60 * 60 * 1000;

export function articleModifiedAt(
  publishedAt: string | Date | null | undefined,
  updatedAt?: string | Date | null
): Date | null {
  const published = publishedAt ? new Date(publishedAt) : null;
  const publishedValid =
    published && !Number.isNaN(published.getTime()) ? published : null;
  const updated = updatedAt ? new Date(updatedAt) : null;
  const updatedValid =
    updated && !Number.isNaN(updated.getTime()) ? updated : null;

  if (
    publishedValid &&
    updatedValid &&
    updatedValid.getTime() - publishedValid.getTime() > ARTICLE_UPDATE_THRESHOLD_MS
  ) {
    return updatedValid;
  }
  return publishedValid || updatedValid;
}

export function articleWasMeaningfullyUpdated(
  publishedAt: string | Date | null | undefined,
  updatedAt?: string | Date | null
): boolean {
  const published = publishedAt ? new Date(publishedAt) : null;
  const modified = articleModifiedAt(publishedAt, updatedAt);
  if (!published || !modified || Number.isNaN(published.getTime())) return false;
  return modified.getTime() !== published.getTime();
}

/**
 * Format a date in India Standard Time with a fixed locale so server and
 * browser HTML match. Part values come from Intl, then the string is assembled
 * without locale-specific connectors such as "at" or narrow spaces.
 */
export function formatDateIST(
  value: string | number | Date,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  }
): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";

  const parts = new Intl.DateTimeFormat("en-IN", {
    ...options,
    timeZone: "Asia/Kolkata",
    calendar: "gregory",
    numberingSystem: "latn",
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      map[part.type] = part.value.replace(/[\u202f\u00a0]/g, " ");
    }
  }

  const day = map.day ? String(Number(map.day)) : "";
  const month = map.month || "";
  const year = map.year || "";
  const weekday = map.weekday || "";
  const hour = map.hour ? String(Number(map.hour)) : "";
  const minute = map.minute || "";
  const dayPeriod = (map.dayPeriod || "").toLowerCase();

  const calendar = [day, month, year].filter(Boolean).join(" ");
  const dateText = weekday
    ? calendar
      ? `${weekday}, ${calendar}`
      : weekday
    : calendar;

  if (!hour) return dateText;
  const time = `${hour}:${minute || "00"}${dayPeriod ? ` ${dayPeriod}` : ""}`;
  return dateText ? `${dateText}, ${time}` : time;
}

export const ORGANIZATION_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "D.58, 520B, Sigra - Mahmoorganj Rd, Sigra",
  addressLocality: "Varanasi",
  addressRegion: "Uttar Pradesh",
  postalCode: "221002",
  addressCountry: "IN",
};

/** Visible newsroom office address (Sigra, Varanasi). Never the PAMF registered office. */
export const OFFICE_ADDRESS_DISPLAY =
  "D.58, 520B, Sigra - Mahmoorganj Rd, Sigra, Varanasi, Uttar Pradesh 221002";

/** Public newsroom phone shown on About and Contact. */
export const OFFICE_PHONE_DISPLAY = "+91 95194 51993";
export const OFFICE_PHONE_TEL = "+919519451993";

export const ORGANIZATION_LANGUAGES = ["English", "Hindi"];

/** Public profiles for NewsMediaOrganization sameAs. Deduped, stable order. */
export const ORGANIZATION_SAME_AS = Array.from(
  new Set([
    "https://www.instagram.com/dalimss.news.banaras/",
    "https://www.youtube.com/@dalimss_news",
    "https://x.com/Dalimss_News",
    "https://www.linkedin.com/company/dalimss-news",
    "https://flipboard.com/@dalimssnews",
    "https://apps.apple.com/in/app/dalimss-news/id6846127204",
    "https://play.google.com/store/apps/details?id=com.dalimss.dalimss_news",
    "https://app.dalimss.news",
    "https://olo.news/source/1262-dalimss-news",
    "https://www.kaggle.com/dalimssnews",
  ])
);

export const ORGANIZATION_DESCRIPTION =
  "Dalimss News publishes national India news, Indian education coverage, Varanasi and Gurugram reporting, and Purvanchal Hindi news.";

export const ORGANIZATION_LOGO = {
  "@type": "ImageObject",
  url: `${SITE_URL}/logo-square.png`,
  width: 512,
  height: 512,
};

/** NewsMediaOrganization fields taken from public site copy only. */
export function newsMediaOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "NewsMediaOrganization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    email: "editor@dalimss.news",
    telephone: "+91-9519451993",
    foundingDate: "2024-02",
    logo: ORGANIZATION_LOGO,
    address: ORGANIZATION_ADDRESS,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "editorial",
      email: "editor@dalimss.news",
      telephone: "+91-6392752976",
      availableLanguage: ORGANIZATION_LANGUAGES,
    },
    areaServed: [
      { "@type": "City", name: "Varanasi" },
      { "@type": "AdministrativeArea", name: "Eastern Uttar Pradesh" },
      { "@type": "City", name: "Gurugram" },
      { "@type": "AdministrativeArea", name: "Delhi-NCR" },
      { "@type": "Country", name: "India" },
    ],
    description: ORGANIZATION_DESCRIPTION,
    sameAs: ORGANIZATION_SAME_AS,
    founder: {
      "@type": "Person",
      name: "Maahir Madhok",
      url: `${SITE_URL}/author/maahir-madhok`,
    },
    parentOrganization: {
      "@type": "Organization",
      name: "PAMF Digimedia Private Limited",
    },
    publishingPrinciples: `${SITE_URL}/editorial-policy`,
    correctionsPolicy: `${SITE_URL}/corrections-policy`,
    ownershipFundingInfo: `${SITE_URL}/ownership`,
    masthead: `${SITE_URL}/masthead`,
    actionableFeedbackPolicy: `${SITE_URL}/corrections-policy`,
  };
}

export function itemListSchema(
  items: { name: string; url: string }[]
): {
  "@context": string;
  "@type": "ItemList";
  numberOfItems: number;
  itemListElement: {
    "@type": "ListItem";
    position: number;
    name: string;
    url: string;
  }[];
} {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

/**
 * Get absolute image URL (handles relative and absolute URLs)
 */
export function absoluteImageUrl(
  url: string | null | undefined
): string {
  if (!url) return DEFAULT_OG_IMAGE;
  if (url.startsWith("http")) return url;
  return `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

/**
 * Return a social-crawler-friendly version of an image.
 *
 * OTT artwork is stored efficiently as WebP, but some link-preview crawlers
 * (notably WhatsApp) do not reliably render WebP Open Graph images. Next's
 * image endpoint returns a widely supported PNG when the crawler does not
 * advertise WebP/AVIF support, while keeping the original artwork unchanged.
 */
export function socialPreviewImageUrl(
  url: string | null | undefined,
  version?: string | number | Date,
  width = 640
): string {
  let sourceUrl = absoluteImageUrl(url);
  if (version !== undefined) {
    const separator = sourceUrl.includes("?") ? "&" : "?";
    const versionValue =
      version instanceof Date ? version.getTime() : String(version);
    sourceUrl = `${sourceUrl}${separator}v=${encodeURIComponent(versionValue)}`;
  }
  return `${SITE_URL}/_next/image?url=${encodeURIComponent(
    sourceUrl
  )}&w=${width}&q=75`;
}

/** Resolve a site-hosted asset without substituting an image fallback. */
export function absoluteUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//i.test(url)) return url;
  return `${SITE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}

/** Format a media duration in seconds as an ISO 8601 duration. */
export function toISO8601Duration(
  totalSeconds: number | null | undefined
): string | undefined {
  if (!Number.isFinite(totalSeconds) || Number(totalSeconds) <= 0) {
    return undefined;
  }

  return `PT${Math.round(Number(totalSeconds))}S`;
}

/**
 * Format ISO date string with India timezone
 */
export function toISOWithTZ(date: string | Date): string {
  const d = new Date(date);
  const indiaOffsetMs = 5.5 * 60 * 60 * 1000;
  return new Date(d.getTime() + indiaOffsetMs)
    .toISOString()
    .replace("Z", "+05:30");
}
