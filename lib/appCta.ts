import { articleBreadcrumbCategory } from "@/lib/categories";
import { isPurvanchalArticle } from "@/lib/purvanchal";

export const APP_PACKAGE = "com.dalimss.dalimss_news";
export const APP_PLAY_LISTING_URL = `https://play.google.com/store/apps/details?id=${APP_PACKAGE}`;
export const APP_WEB_URL = "https://app.dalimss.news";
export const APP_JOBS_URL = `${APP_WEB_URL}/app?tab=jobs`;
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
  jobsHref?: string;
  jobsLabel?: string;
};

const LOCAL_JOBS_STORY =
  /\b(jobs?|vacanc(?:y|ies)|recruitment|walk[\s-]?in|hiring|naukri|bharti|openings?)\b|भर्ती|नौकरी|रिक्ति/i;

export function isLocalJobsStory(story: AppCtaStory): boolean {
  const city = appCtaCity(story);
  if (city !== "varanasi" && city !== "gurgaon" && city !== "purvanchal") {
    return false;
  }
  return LOCAL_JOBS_STORY.test(appCtaHay(story));
}

export function appJobsUrl(opts: {
  campaign: string;
  content: string;
}): string {
  const query = [
    "tab=jobs",
    "utm_source=dalimss_news",
    "utm_medium=inline",
    `utm_campaign=${opts.campaign}_launch`,
    `utm_content=${opts.content}`,
  ].join("&");
  return `${APP_WEB_URL}/app?${query}`;
}

function localJobsCopy(city: AppCtaCity, lang: AppCtaLang): string {
  const name = CITY_NAME[city][lang];
  if (lang === "hi") {
    return name
      ? `${name} की लोकल जॉब्स Dalimss News ऐप में देखें। फ्री ऐप, Android और iPhone पर।`
      : "लोकल जॉब्स Dalimss News ऐप में देखें। फ्री ऐप, Android और iPhone पर।";
  }
  return name
    ? `See ${name} local jobs in the Dalimss News app. Free for Android and iPhone.`
    : "See local jobs in the Dalimss News app. Free for Android and iPhone.";
}

/**
 * App-box haystack: title, slug words, category and tags. Same fields the
 * Pocket Jyotish hard-news gate reads, kept local so that gate can stay wide.
 */
function appCtaHay(story: AppCtaStory): string {
  const slugText = (story.slug || "").replace(/-/g, " ");
  return [story.title, slugText, story.category, story.tags].filter(Boolean).join(" ");
}

/**
 * Politics and non-crime court labels still hide the box, including mixed
 * values such as "India, Gurugram, Politics". Crime, accident and police
 * labels do not hide it on their own.
 */
const APP_CTA_POLITICS_CATEGORY = /^(politics|political|राजनीति)$/i;
const APP_CTA_COURT_CATEGORY = /^(courts?|अदालत|कोर्ट)$/i;

function categoryParts(category?: string | null): string[] {
  if (!category) return [];
  return category
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function categoryMatches(category: string | null | undefined, re: RegExp): boolean {
  return categoryParts(category).some((part) => re.test(part));
}

/**
 * Crime and accident reporting, including theft, arrest, police cases,
 * road crashes, injuries and deaths in those stories. Used so a crime
 * story that also mentions a court still gets the box.
 */
const APP_CTA_CRIME_ACCIDENT_CATEGORY =
  /^(crime|crimes|criminal|police|accident|accidents|अपराध|हादसा)$/i;
const APP_CTA_CRIME_ACCIDENT_EN =
  /\b(crimes?|criminals?|thefts?|thie(?:f|ves)|stolen|steal(?:s|ing)?|robber(?:y|ies|s)?|robbed|loot(?:s|ed|ing)?|burglar(?:y|ies|s)?|snatch(?:es|ed|ing|ers?)?|pickpocket(?:s|ing)?|dacoity|accused|arrest(?:s|ed)?|fir|police|cops?|custody|kidnap(?:s|ped|ping)?|abduct(?:ed|ion|s)?|extortion|smuggl(?:ing|ed|ers?)|scams?|frauds?|murders?|murdered|homicides?|accidents?|crash(?:es|ed|ing)?|collisions?|hit[\s-]and[\s-]run|injur(?:ed|ies|y)|killed|kills|died|dies)\b/i;
const APP_CTA_CRIME_ACCIDENT_HI =
  /(अपराध|चोरी|चोर|लूट|डकैती|छिनैती|गिरफ्तार|गिरफ्तारी|पुलिस|आरोपी|अपहरण|ठगी|घोटाला|हत्या|हादसा|हादसे|दुर्घटना|घायल|मौत)/;

function isCrimeOrAccidentStory(story: AppCtaStory, hay: string): boolean {
  if (categoryMatches(story.category, APP_CTA_CRIME_ACCIDENT_CATEGORY)) return true;
  return APP_CTA_CRIME_ACCIDENT_EN.test(hay) || APP_CTA_CRIME_ACCIDENT_HI.test(hay);
}

/**
 * Stories where a download prompt would look exploitative. Crime and
 * accident reporting is not in this list.
 */
const APP_CTA_DISTRESSING_EN =
  /\b(suicides?|suicidal|self[\s-]?harm|rapes?|raped|gang[\s-]?rapes?|sexual[\s-]+assaults?|sexually[\s-]+assaulted|sexual[\s-]+offences?|sexual[\s-]+offenses?|molest(?:ed|ation|s)?|pocso|terrors?|terrorists?|terrorism|communal|riots?|lynch(?:ed|ing|ings)?|massacres?)\b/i;
const APP_CTA_DISTRESSING_HI =
  /(आत्महत्या|खुदकुशी|बलात्कार|दुष्कर्म|यौन\s?(?:उत्पीड़न|शोषण|हमला|अपराध)|छेड़छाड़|पॉक्सो|पोक्सो|आतंकवाद|आतंकी|आतंक|सांप्रदायिक|साम्प्रदायिक|सम्प्रदायिक|संप्रदायिक|दंगा|लिंचिंग)/;

const APP_CTA_MISSING_CHILD_EN =
  /\b(?:missing[\s-]+(?:child(?:ren)?|kids?|minors?|toddlers?|infants?|boys?|girls?|teens?|teenagers?)|(?:child(?:ren)?|kids?|minors?|toddlers?|infants?|boys?|girls?|teens?|teenagers?)[\s-]+missing)\b/i;
const APP_CTA_MISSING_CHILD_HI =
  /(?:लापता|गायब).{0,16}(?:बच्चा|बच्ची|बच्चे|बालक|बालिका|नाबालिग|किशोर|किशोरी)|(?:बच्चा|बच्ची|बच्चे|बालक|बालिका|नाबालिग|किशोर|किशोरी).{0,16}(?:लापता|गायब)/;

const APP_CTA_CHILD_EN =
  /\b(child(?:ren)?|kids?|minors?|toddlers?|infants?|boys?|girls?|teens?|teenagers?|stepdaughters?|stepson)\b/i;
const APP_CTA_CHILD_HI = /(बच्चा|बच्ची|बच्चे|बालक|बालिका|नाबालिग|किशोर|किशोरी|नाबालिग़)/;
const APP_CTA_CHILD_HARM_EN =
  /\b(killed|kills|dead|died|dies|death|murder(?:ed|s)?|homicides?|rape[sd]?|assault(?:ed|s)?|molest(?:ed|ation)?|drown(?:ed|ing|s)?|victims?|kidnap(?:s|ped|ping)?|abduct(?:ed|ion|s)?|missing|injur(?:ed|ies|y)|pocso|sexual)\b/i;
const APP_CTA_CHILD_HARM_HI =
  /(मौत|मृत्यु|हत्या|बलात्कार|दुष्कर्म|हमला|अपहरण|लापता|घायल|डूब|यौन)/;

const APP_CTA_DISASTER_EN =
  /\b(disasters?|flood(?:s|ed|ing)?|earthquakes?|cyclones?|landslides?|stampedes?|collapses?|collapsed|wall[\s-]collapse|fires?|blaze|explosions?|blasts?|cloudbursts?)\b/i;
const APP_CTA_DISASTER_HI =
  /(आपदा|बाढ़|भूकंप|भूकम्प|चक्रवात|भूस्खलन|भगदड़|आगजनी|अग्निकांड|विस्फोट|धमाका|दीवार\s?गिरी|मकान\s?गिरा)/;
const APP_CTA_DEATH_EN = /\b(deaths?|dead|died|dies|dying|killed|kills|killing)\b/i;
const APP_CTA_DEATH_HI = /(मौत|मृत्यु|निधन|मारे\s?गए|मारा\s?गया|जान\s?गई)/;
/** Unexplained deaths, often suicide, unless the story is clearly an accident or murder. */
const APP_CTA_FOUND_DEAD_EN = /\b(?:found[\s-]+dead|bodies[\s-]+found|body[\s-]+found)\b/i;
const APP_CTA_FOUND_DEAD_HI = /(शव\s?(?:मिला|मिली|मिले)|लाश\s?(?:मिली|मिला)|मृत\s?(?:मिला|मिली|पाए|पाया|पाई))/;
const APP_CTA_FOUND_DEAD_EXPLAINED_EN =
  /\b(accidents?|crash(?:es|ed|ing)?|hit[\s-]and[\s-]run|murders?|murdered|homicides?)\b/i;
const APP_CTA_FOUND_DEAD_EXPLAINED_HI = /(हादसा|दुर्घटना|हत्या)/;

function isChildVictimStory(hay: string): boolean {
  if (APP_CTA_MISSING_CHILD_EN.test(hay) || APP_CTA_MISSING_CHILD_HI.test(hay)) return true;
  const child = APP_CTA_CHILD_EN.test(hay) || APP_CTA_CHILD_HI.test(hay);
  if (!child) return false;
  return APP_CTA_CHILD_HARM_EN.test(hay) || APP_CTA_CHILD_HARM_HI.test(hay);
}

function isDisasterWithDeaths(hay: string): boolean {
  const disaster = APP_CTA_DISASTER_EN.test(hay) || APP_CTA_DISASTER_HI.test(hay);
  if (!disaster) return false;
  return APP_CTA_DEATH_EN.test(hay) || APP_CTA_DEATH_HI.test(hay);
}

function isUnexplainedFoundDead(hay: string): boolean {
  const found = APP_CTA_FOUND_DEAD_EN.test(hay) || APP_CTA_FOUND_DEAD_HI.test(hay);
  if (!found) return false;
  return !(APP_CTA_FOUND_DEAD_EXPLAINED_EN.test(hay) || APP_CTA_FOUND_DEAD_EXPLAINED_HI.test(hay));
}

/**
 * Politics stays off the app box. Court stories stay off unless they are
 * crime or accident reporting, which often names a court or custody.
 */
const APP_CTA_POLITICS_EN =
  /\b(politics?|political|elections?|polls?|bjp|congress|samajwadi|aap|bsp|minister|mla|cm|chief[\s-]minister)\b/i;
const APP_CTA_POLITICS_HI =
  /(राजनीति|राजनीतिक|चुनाव|भाजपा|कांग्रेस|सपा|बसपा|मंत्री|विधायक|मुख्यमंत्री)/;
const APP_CTA_COURT_EN =
  /\b(courts?|verdict|bail|tribunals?|judges?|litigation)\b/i;
const APP_CTA_COURT_HI = /(अदालत|कोर्ट|जमानत|न्यायाधिकरण)/;

/**
 * True when the app box must stay off. Crime and accident stories return
 * false unless they are also suicide, sexual violence, a child victim or
 * missing child, terror, communal violence, or a disaster with deaths.
 * Politics and non-crime court stories still return true. Pocket Jyotish
 * classification is not used here.
 */
export function isAppCtaExcludedStory(story: AppCtaStory): boolean {
  const hay = appCtaHay(story);
  if (APP_CTA_DISTRESSING_EN.test(hay) || APP_CTA_DISTRESSING_HI.test(hay)) return true;
  if (isChildVictimStory(hay) || isDisasterWithDeaths(hay) || isUnexplainedFoundDead(hay)) return true;
  if (categoryMatches(story.category, /^(tragedy|terror|terrorism|आतंक)$/i)) return true;
  if (isCrimeOrAccidentStory(story, hay)) return false;
  if (categoryMatches(story.category, APP_CTA_POLITICS_CATEGORY)) return true;
  if (categoryMatches(story.category, APP_CTA_COURT_CATEGORY)) return true;
  if (APP_CTA_POLITICS_EN.test(hay) || APP_CTA_POLITICS_HI.test(hay)) return true;
  if (APP_CTA_COURT_EN.test(hay) || APP_CTA_COURT_HI.test(hay)) return true;
  return false;
}

/**
 * The end-of-story app box. Suicide, sexual violence, child victims,
 * missing children, terror, communal violence, disasters with deaths,
 * politics and non-crime court stories get none. Crime and accident
 * stories, including theft, arrest, police cases, road crashes, injuries
 * and deaths reported as news, get the box.
 */
export function appCtaForStory(
  story: AppCtaStory,
  content: "article" | "article_mid" = "article"
): AppCta | null {
  if (isAppCtaExcludedStory(story)) return null;
  const lang: AppCtaLang = story.language === "hi" ? "hi" : "en";
  const city = appCtaCity(story);
  const campaign = city === "generic" ? "india" : city;
  const jobs = isLocalJobsStory(story);
  return {
    city,
    lang,
    text: jobs ? localJobsCopy(city, lang) : appCtaCopy(city, lang),
    button: APP_CTA_BUTTON[lang],
    label: jobs
      ? lang === "hi"
        ? "Dalimss News लोकल जॉब्स"
        : "Dalimss News Local Jobs"
      : APP_CTA_LABEL[lang],
    iosButton: APP_CTA_IOS_BUTTON[lang],
    iosHref: appStoreUrl({
      medium: "inline",
      campaign,
      content,
      source: APP_UTM_SOURCE_STORY,
    }),
    href: appPlayUrl({
      medium: "inline",
      campaign,
      content,
      source: APP_UTM_SOURCE_STORY,
    }),
    ...(jobs
      ? {
          jobsHref: appJobsUrl({ campaign, content: "local_jobs" }),
          jobsLabel: lang === "hi" ? "लोकल जॉब्स खोलें" : "Open Local Jobs",
        }
      : {}),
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
