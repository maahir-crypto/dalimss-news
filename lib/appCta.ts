import { articleBreadcrumbCategory } from "@/lib/categories";
import { isPurvanchalArticle } from "@/lib/purvanchal";

export const APP_PACKAGE = "com.dalimss.dalimss_news";
export const APP_PLAY_LISTING_URL = `https://play.google.com/store/apps/details?id=${APP_PACKAGE}`;
export const APP_WEB_URL = "https://app.dalimss.news";
export const APP_HOME_DEEP_LINK = `${APP_WEB_URL}/app`;
export const APP_JOBS_URL = `${APP_HOME_DEEP_LINK}?tab=jobs`;
export const APP_GAMES_URL = `${APP_HOME_DEEP_LINK}?tab=games`;
export const APP_QR_GET_URL = `${APP_WEB_URL}/get?c=site_qr`;
/** iPhone and iPad app, live on the App Store since 12 Dec 2026 (bundle com.dalimss.news). */
export const APP_STORE_LISTING_URL =
  "https://apps.apple.com/in/app/dalimss-news/id6846127204";
export const APP_STORE_ID = "6846127204";

export type AppLinkMedium = "banner" | "inline" | "footer";
export type AppCtaCity = "varanasi" | "gurgaon" | "purvanchal" | "generic";
export type AppCtaLang = "en" | "hi";
export type AppCtaVertical =
  | "jobs"
  | "education"
  | "civic"
  | "finance"
  | "games"
  | "voices"
  | "technology"
  | "automotive"
  | "default";

export type AppGetSection =
  | "site_jobs"
  | "site_education"
  | "site_varanasi"
  | "site_gurgaon"
  | "site_civic"
  | "site_games"
  | "site_finance"
  | "site_voices"
  | "site_tech"
  | "site_auto"
  | "site_home"
  | "site_app"
  | "site_qr";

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

/** Apple provider token, when the newsroom has set NEXT_PUBLIC_APPLE_PROVIDER_TOKEN. */
export function appleProviderToken(): string {
  return (process.env.NEXT_PUBLIC_APPLE_PROVIDER_TOKEN || "").trim();
}

/**
 * App Store campaign link with UTM tags. Apple App Store Connect attributes
 * campaigns through pt/ct/mt=8, which are also added when the provider token
 * is set. No provider token is required for the listing to open.
 */
export function appStoreUrl(opts: {
  medium: AppLinkMedium;
  campaign: string;
  content: string;
  source?: string;
  placement?: string;
}): string {
  const token = appleProviderToken();
  const utm = [
    "utm_source=" + encodeURIComponent(opts.source ?? "website"),
    "utm_medium=" + encodeURIComponent(opts.medium),
    "utm_campaign=" + encodeURIComponent(opts.campaign + "_launch"),
    "utm_content=" + encodeURIComponent(opts.content),
  ].join("&");
  if (!token) return `${APP_STORE_LISTING_URL}?${utm}`;
  const placement = (opts.placement || opts.content || "site").replace(
    /[^a-z0-9_]/gi,
    "_"
  );
  const query = [
    `pt=${encodeURIComponent(token)}`,
    `ct=${encodeURIComponent(placement)}`,
    "mt=8",
  ].join("&");
  return `${APP_STORE_LISTING_URL}?${query}`;
}

export function appGetUrl(section: AppGetSection): string {
  return `${APP_WEB_URL}/get?c=${section}`;
}

export function appJobsDeepLink(city?: AppCtaCity | null): string {
  if (city === "varanasi") return `${APP_HOME_DEEP_LINK}?tab=jobs&city=varanasi`;
  if (city === "gurgaon") return `${APP_HOME_DEEP_LINK}?tab=jobs&city=gurgaon`;
  return APP_JOBS_URL;
}

export function appCityDeepLink(city: AppCtaCity): string {
  if (city === "varanasi") return `${APP_HOME_DEEP_LINK}?city=varanasi`;
  if (city === "gurgaon") return `${APP_HOME_DEEP_LINK}?city=gurgaon`;
  return APP_HOME_DEEP_LINK;
}

export function appSectionDeepLink(
  section: "education" | "technology" | "automotive" | "voices",
  articleSlug?: string | null
): string {
  if (section === "voices" && articleSlug) {
    return `${APP_HOME_DEEP_LINK}?section=voices&article=${encodeURIComponent(articleSlug)}`;
  }
  return `${APP_HOME_DEEP_LINK}?section=${section}`;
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

export const APP_CTA_OPEN_BUTTON: Record<AppCtaLang, string> = {
  en: "Open in App",
  hi: "ऐप में खोलें",
};

export const APP_CTA_LABEL: Record<AppCtaLang, string> = {
  en: "Dalimss News app",
  hi: "Dalimss News ऐप",
};

export const APP_QR_CAPTION: Record<AppCtaLang, string> = {
  en: "Scan to get the app",
  hi: "ऐप पाने के लिए स्कैन करें",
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
  const hay = appCtaHay(story).toLowerCase();
  if (/\b(varanasi|banaras|kashi)\b/.test(hay) || /वाराणसी|बनारस|काशी/.test(hay)) {
    return "varanasi";
  }
  if (/\b(gurugram|gurgaon)\b/.test(hay) || /गुरुग्राम|गुड़गांव|गुडगाँव/.test(hay)) {
    return "gurgaon";
  }
  return "generic";
}

export type AppCta = {
  city: AppCtaCity;
  lang: AppCtaLang;
  vertical: AppCtaVertical;
  text: string;
  button: string;
  label: string;
  href: string;
  iosButton: string;
  iosHref: string;
  openHref: string;
  openLabel: string;
  deepHref: string;
  qrHref: string;
  qrCaption: string;
  jobsHref?: string;
  jobsLabel?: string;
};

const JOBS_TAGS = new Set([
  "jobs",
  "local-jobs",
  "sarkari-jobs",
  "rojgar-mela",
  "vacancy",
  "recruitment",
]);
const EDUCATION_TAGS = new Set([
  "school-holidays",
  "school-holiday",
  "exam-alerts",
  "admit-card",
  "results",
  "board-exams",
  "admissions",
  "cbse",
  "mgkvp",
  "kvs",
]);
const CIVIC_TAGS = new Set([
  "govt-schemes",
  "traffic-diversion",
  "civic-updates",
  "weather-alert",
  "fog-alert",
  "power-cut",
  "water-supply",
]);
const FINANCE_TAGS = new Set([
  "sip-emi",
  "income-tax",
  "gold-silver-rates",
  "personal-finance",
]);
const GAMES_TAGS = new Set([
  "games",
  "entertainment",
  "ott",
  "cricket",
  "sports",
  "trending",
]);
const VOICES_TAGS = new Set([
  "voices",
  "startups",
  "startup",
  "contributors",
  "contributor",
  "opinion",
]);
const TECH_TAGS = new Set(["tech-launch", "telecom-plans"]);
const AUTO_TAGS = new Set(["auto-launch", "ev-updates", "transport-rules"]);
const PRICE_TAGS = new Set(["price-alert", "price-cut", "price-hike"]);

const LOCAL_JOBS_STORY =
  /\b(jobs?|vacanc(?:y|ies)|recruitment|walk[\s-]?in|hiring|naukri|bharti|sarkari|rojgar[\s-]?mela|openings?)\b|भर्ती|नौकरी|रिक्ति|रोजगार\s?मेला/i;
const EDUCATION_STORY =
  /\b(school[\s-]?holidays?|schools?\s+closed|exam[\s-]?alerts?|admit[\s-]?cards?|results?|board[\s-]?exams?|admissions?|cbse|mgkvp|kvs)\b|स्कूल.{0,12}छुट्टी|परीक्षा|रिजल्ट|प्रवेश/i;
const CIVIC_STORY =
  /\b(govt[\s-]?schemes?|traffic[\s-]?diversions?|civic[\s-]?updates?|weather[\s-]?alerts?|fog[\s-]?alerts?|power[\s-]?cuts?|water[\s-]?supply)\b|ट्रैफिक|कोहरा|बिजली\s?कट|जलापूर्ति/i;
const FINANCE_STORY =
  /\b(sip|emi|income[\s-]?tax|gold[\s-]?rates?|silver[\s-]?rates?|personal[\s-]?finance|calculators?)\b|सोने\s?का\s?भाव|आयकर/i;
const GAMES_STORY =
  /\b(games?|entertainment|ott|cricket|sports?|trending|netflix|bollywood)\b|खेल|मनोरंजन/i;
const VOICES_STORY =
  /\b(startups?|contributors?|opinion|voices)\b/i;
const AUTO_STORY =
  /\b(auto[\s-]?launch|ev[\s-]?updates?|electric vehicles?|transport[\s-]?rules?|cars?|bikes?|scooters?)\b/i;
const TECH_STORY =
  /\b(tech[\s-]?launch|telecom[\s-]?plans?|smartphones?|price[\s-]?(?:alert|cut|hike))\b/i;

export function storyTagList(tags?: string | null): string[] {
  if (!tags) return [];
  return tags
    .split(/[,|]/)
    .map((tag) => tag.trim().toLowerCase().replace(/\s+/g, "-"))
    .filter(Boolean);
}

function hasExactTag(story: AppCtaStory, allowed: Set<string>): boolean {
  return storyTagList(story.tags).some((tag) => allowed.has(tag));
}

function categoryHas(story: AppCtaStory, re: RegExp): boolean {
  return categoryParts(story.category).some((part) => re.test(part));
}

/**
 * App-box haystack: title, slug words, category and tags. Same fields the
 * Pocket Jyotish hard-news gate reads, kept local so that gate can stay wide.
 */
export function appCtaHay(story: AppCtaStory): string {
  const slugText = (story.slug || "").replace(/-/g, " ");
  return [story.title, slugText, story.category, story.tags].filter(Boolean).join(" ");
}

export function appCtaVertical(story: AppCtaStory): AppCtaVertical {
  const hay = appCtaHay(story);
  if (hasExactTag(story, JOBS_TAGS) || LOCAL_JOBS_STORY.test(hay)) return "jobs";
  if (hasExactTag(story, EDUCATION_TAGS) || EDUCATION_STORY.test(hay)) {
    return "education";
  }
  if (hasExactTag(story, CIVIC_TAGS) || CIVIC_STORY.test(hay)) return "civic";
  if (hasExactTag(story, FINANCE_TAGS) || FINANCE_STORY.test(hay)) return "finance";
  if (
    hasExactTag(story, GAMES_TAGS) ||
    categoryHas(story, /^(entertainment|sports|खेल|मनोरंजन)$/i) ||
    GAMES_STORY.test(hay)
  ) {
    return "games";
  }
  if (
    hasExactTag(story, VOICES_TAGS) ||
    categoryHas(story, /^(opinion|editorial|startup|startups|voices)$/i) ||
    VOICES_STORY.test(hay)
  ) {
    return "voices";
  }
  if (
    hasExactTag(story, AUTO_TAGS) ||
    categoryHas(story, /^(automotive|auto)$/i) ||
    (hasExactTag(story, PRICE_TAGS) && AUTO_STORY.test(hay))
  ) {
    return "automotive";
  }
  if (
    hasExactTag(story, TECH_TAGS) ||
    hasExactTag(story, PRICE_TAGS) ||
    categoryHas(story, /^(technology|tech|technology news)$/i) ||
    TECH_STORY.test(hay)
  ) {
    return "technology";
  }
  if (categoryHas(story, /^(education|शिक्षा)$/i)) return "education";
  return "default";
}

export function isLocalJobsStory(story: AppCtaStory): boolean {
  return appCtaVertical(story) === "jobs";
}

export function appJobsUrl(opts: {
  campaign: string;
  content: string;
  city?: AppCtaCity | null;
}): string {
  return appJobsDeepLink(opts.city ?? (opts.campaign === "gurgaon" ? "gurgaon" : opts.campaign === "varanasi" ? "varanasi" : null));
}

function localJobsCopy(city: AppCtaCity, lang: AppCtaLang): string {
  const name = CITY_NAME[city][lang];
  if (lang === "hi") {
    return name
      ? `${name} की लोकल जॉब्स Dalimss News ऐप में देखें। वाराणसी और गुरुग्राम की 150+ लाइव लिस्टिंग, हिंदी और अंग्रेजी में।`
      : "Dalimss News ऐप में लोकल जॉब्स देखें। वाराणसी और गुरुग्राम की 150+ लाइव लिस्टिंग, हिंदी और अंग्रेजी में।";
  }
  return name
    ? `Browse verified ${name} vacancies on Local Jobs in the Dalimss News app. 150+ live listings across Varanasi and Gurugram.`
    : "Browse verified local vacancies on Local Jobs in the Dalimss News app. 150+ live listings across Varanasi and Gurugram.";
}

function educationCopy(lang: AppCtaLang): string {
  return lang === "hi"
    ? "स्कूल की छुट्टी, परीक्षा और रिजल्ट अलर्ट फोन पर पाएं। Dalimss News ऐप, Android और iPhone पर फ्री।"
    : "Get instant school holiday, exam and result alerts on your phone with the Dalimss News app.";
}

function civicCopy(city: AppCtaCity, lang: AppCtaLang): string {
  const name = CITY_NAME[city][lang];
  if (lang === "hi") {
    return name
      ? `${name} के लाइव ट्रैफिक, मौसम और सिविक अलर्ट Dalimss News ऐप में पाएं।`
      : "शहर के लाइव ट्रैफिक, मौसम और सिविक अलर्ट Dalimss News ऐप में पाएं।";
  }
  return name
    ? `Get live ${name} traffic, weather and civic alerts in the Dalimss News app.`
    : "Get live city traffic, weather and civic alerts in the Dalimss News app.";
}

function financeCopy(lang: AppCtaLang): string {
  return lang === "hi"
    ? "SIP, EMI, इनकम टैक्स कैलकुलेटर और रोज के भाव Dalimss News ऐप में देखें।"
    : "Use SIP, EMI and tax calculators and check daily rates in the Dalimss News app.";
}

function gamesCopy(lang: AppCtaLang): string {
  return lang === "hi"
    ? "खेल और मनोरंजन की खबरें 60 शब्दों में Dalimss News ऐप पर पढ़ें।"
    : "Read sports and entertainment news in 60 words in the Dalimss News app.";
}

function voicesCopy(lang: AppCtaLang): string {
  return lang === "hi"
    ? "स्टार्टअप्स और Voices Dalimss News ऐप में पढ़ें। फ्री ऐप, Android और iPhone पर।"
    : "Read Startups and Voices in the Dalimss News app. Free for Android and iPhone.";
}

function techAutoCopy(lang: AppCtaLang): string {
  return lang === "hi"
    ? "भारत के टेक और ऑटो लॉन्च, प्राइस अलर्ट और EV अपडेट Dalimss News ऐप पर ट्रैक करें।"
    : "Track India tech & auto launches, price alerts, and EV updates on the Dalimss News app.";
}

function verticalCopy(
  vertical: AppCtaVertical,
  city: AppCtaCity,
  lang: AppCtaLang
): string {
  if (vertical === "jobs") return localJobsCopy(city, lang);
  if (vertical === "education") return educationCopy(lang);
  if (vertical === "civic") return civicCopy(city, lang);
  if (vertical === "finance") return financeCopy(lang);
  if (vertical === "games") return gamesCopy(lang);
  if (vertical === "voices") return voicesCopy(lang);
  if (vertical === "technology" || vertical === "automotive") return techAutoCopy(lang);
  return appCtaCopy(city, lang);
}

function verticalLabel(vertical: AppCtaVertical, lang: AppCtaLang): string {
  if (vertical === "jobs") {
    return lang === "hi" ? "Dalimss News लोकल जॉब्स" : "Dalimss News Local Jobs";
  }
  return APP_CTA_LABEL[lang];
}

export function applePlacementFor(
  vertical: AppCtaVertical,
  content: string
): string {
  if (content === "homepage_strip" || content === "home_strip") return "home_strip";
  if (content === "app_page") return "app_page";
  if (content === "jobs_hub") return "jobs_hub";
  if (vertical === "jobs") return content === "article_mid" ? "article_jobs_mid" : "article_jobs";
  if (vertical === "education") return content === "article_mid" ? "article_edu_mid" : "article_edu";
  if (vertical === "civic") return content === "article_mid" ? "article_civic_mid" : "article_civic";
  if (vertical === "finance") return content === "article_mid" ? "article_finance_mid" : "article_finance";
  if (vertical === "games") return content === "article_mid" ? "article_games_mid" : "article_games";
  if (vertical === "voices") return content === "article_mid" ? "article_voices_mid" : "article_voices";
  if (vertical === "technology") return content === "article_mid" ? "article_tech_mid" : "article_tech";
  if (vertical === "automotive") return content === "article_mid" ? "article_auto_mid" : "article_auto";
  return content === "article_mid" ? "article_mid" : content || "article";
}

export function playContentFor(
  vertical: AppCtaVertical,
  content: "article" | "article_mid" | string
): string {
  if (vertical === "default") {
    return content;
  }
  const prefix =
    vertical === "education"
      ? "article_edu"
      : vertical === "jobs"
        ? "article_jobs"
        : vertical === "civic"
          ? "article_civic"
          : vertical === "finance"
            ? "article_finance"
            : vertical === "games"
              ? "article_games"
              : vertical === "technology"
                ? "article_tech"
                : vertical === "automotive"
                  ? "article_auto"
                  : "article_voices";
  return content === "article_mid" ? `${prefix}_mid` : prefix;
}

export function appGetSectionFor(
  vertical: AppCtaVertical,
  city: AppCtaCity
): AppGetSection {
  if (vertical === "jobs") return "site_jobs";
  if (vertical === "education") return "site_education";
  if (vertical === "technology") return "site_tech";
  if (vertical === "automotive") return "site_auto";
  if (vertical === "civic") {
    if (city === "varanasi") return "site_varanasi";
    if (city === "gurgaon") return "site_gurgaon";
    return "site_civic";
  }
  if (vertical === "finance") return "site_finance";
  if (vertical === "voices") return "site_voices";
  if (city === "varanasi") return "site_varanasi";
  if (city === "gurgaon") return "site_gurgaon";
  return "site_home";
}

export function appDeepLinkForStory(story: AppCtaStory): string {
  const vertical = appCtaVertical(story);
  const city = appCtaCity(story);
  if (vertical === "jobs") return appJobsDeepLink(city);
  if (vertical === "voices") return appSectionDeepLink("voices", story.slug);
  if (vertical === "education") return appSectionDeepLink("education");
  if (vertical === "technology") return appSectionDeepLink("technology");
  if (vertical === "automotive") return appSectionDeepLink("automotive");
  if (city === "varanasi" || city === "gurgaon") return appCityDeepLink(city);
  return APP_HOME_DEEP_LINK;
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
  const vertical = appCtaVertical(story);
  const campaign = city === "generic" ? "india" : city;
  const playContent = playContentFor(vertical, content);
  const placement = applePlacementFor(vertical, content);
  const jobs = vertical === "jobs";
  const deepHref = appDeepLinkForStory(story);
  return {
    city,
    lang,
    vertical,
    text: verticalCopy(vertical, city, lang),
    button: APP_CTA_BUTTON[lang],
    label: verticalLabel(vertical, lang),
    iosButton: APP_CTA_IOS_BUTTON[lang],
    iosHref: appStoreUrl({
      medium: "inline",
      campaign,
      content: playContent,
      source: APP_UTM_SOURCE_STORY,
      placement,
    }),
    href: appPlayUrl({
      medium: "inline",
      campaign,
      content: playContent,
      source: APP_UTM_SOURCE_STORY,
    }),
    openHref: appGetUrl(appGetSectionFor(vertical, city)),
    openLabel: APP_CTA_OPEN_BUTTON[lang],
    deepHref,
    qrHref: APP_QR_GET_URL,
    qrCaption: APP_QR_CAPTION[lang],
    ...(jobs
      ? {
          jobsHref: appJobsDeepLink(city),
          jobsLabel: lang === "hi" ? "लोकल जॉब्स खोलें" : "Open Local Jobs",
        }
      : {}),
  };
}

/** Jobs hub box, independent of a single story. */
export function appCtaForJobsHub(
  city: "varanasi" | "gurgaon" | "generic" = "generic"
): AppCta {
  const lang: AppCtaLang = "en";
  const campaign = city === "generic" ? "india" : city;
  return {
    city,
    lang,
    vertical: "jobs",
    text: localJobsCopy(city, lang),
    button: APP_CTA_BUTTON[lang],
    label: verticalLabel("jobs", lang),
    iosButton: APP_CTA_IOS_BUTTON[lang],
    iosHref: appStoreUrl({
      medium: "inline",
      campaign,
      content: "jobs_hub",
      source: APP_UTM_SOURCE_STORY,
      placement: "jobs_hub",
    }),
    href: appPlayUrl({
      medium: "inline",
      campaign,
      content: "jobs_hub",
      source: APP_UTM_SOURCE_STORY,
    }),
    openHref: appGetUrl("site_jobs"),
    openLabel: APP_CTA_OPEN_BUTTON[lang],
    deepHref: appJobsDeepLink(city),
    qrHref: APP_QR_GET_URL,
    qrCaption: APP_QR_CAPTION[lang],
    jobsHref: appJobsDeepLink(city),
    jobsLabel: "Open Local Jobs",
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
