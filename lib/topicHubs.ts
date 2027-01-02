import {
  CITY_TODAY_STORY_LIMIT,
  buildCityTodayBlock,
  type CityTodayBlock,
} from "@/lib/cityToday";
import { latestStories, type LatestStory } from "@/lib/latestStories";
import { listingSlugNotIn } from "@/lib/listingExclusions";
import { applyListingPins } from "@/lib/listingPins";
import { cleanHubListingTitle } from "@/lib/listingTitle";
import { GetServerSideProps } from "next";
import prisma from "@/lib/prisma";
import { Article } from "@/types";
import { listingHtmlCacheTag, setPublicPageCache } from "@/lib/publicCache";
import { toListingArticle } from "@/lib/listingArticle";
import {
  TOPIC_HUB_PAGE_SIZE,
  isListingPageInRange,
  listingTotalPages,
  listingWindow,
  parsePageParam,
} from "@/lib/pagination";

export type TopicHubConfig = {
  slug: string;
  title: string;
  titleHi?: string;
  /** Full document title, including the site name. */
  seoTitle?: string;
  /** English H1. Falls back to title. */
  h1?: string;
  description: string;
  /** Visible intro under the H1. Falls back to description (the meta description). */
  intro?: string;
  /** One text link rendered under the intro. */
  introLink?: { label: string; href: string };
  /**
   * Opt-in city name for the compact newest-stories block.
   * Only the Varanasi and Gurugram hubs set this.
   */
  cityTodayName?: string;
  /** How many stories the today block lists. Default CITY_TODAY_STORY_LIMIT. */
  cityTodayLimit?: number;
  /** Show the India date in the "Today in" heading. */
  cityTodayDated?: boolean;
  /** The place this hub covers, added to the CollectionPage schema as `about`. */
  place?: { name: string; alternateName?: string[]; containedIn?: string };
  canonicalPath: string;
  feedPath?: string;
  keywords: string[];
  /** Generic terms that identify this topic only in Varanasi stories. */
  localKeywords?: string[];
  /** Topic hubs that should list only stories specifically about the topic. */
  specificTopic?: boolean;
  backgroundLinks: { label: string; href: string }[];
  faqs: { question: string; answer: string }[];
};

export type TopicHubProps = {
  hub: TopicHubConfig;
  articles: Article[];
  latestUpdate: string | null;
  latestArticles: LatestStory[];
  /** Null on hubs that do not opt in, and when that city has no stories. */
  cityToday: CityTodayBlock | null;
  page: number;
  totalPages: number;
};

export const TOPIC_HUBS: Record<string, TopicHubConfig> = {
  varanasi: {
    slug: "varanasi",
    cityTodayName: "Varanasi",
    cityTodayLimit: 12,
    cityTodayDated: true,
    place: {
      name: "Varanasi",
      alternateName: ["Banaras", "Benares", "Kashi"],
      containedIn: "Uttar Pradesh",
    },
    title: "Varanasi News",
    titleHi: "वाराणसी समाचार",
    seoTitle: "Varanasi News Today: Latest Banaras News | Dalimss News",
    h1: "Varanasi News Today: Latest Banaras News",
    description:
      "Varanasi news today in English from Dalimss News: traffic diversions, school orders, BHU, police, civic works, ghats and temples in Banaras.",
    intro:
      "Varanasi news today in English, newest first: Dalimss News Varanasi reports traffic diversions and VIP movement, school closures and DM orders, BHU and university notices, police and court updates, Nagar Nigam and VDA works, power cuts, the ghats, Kashi Vishwanath Dham and tourism in Banaras. Stories are filed from our Sigra newsroom under the Saurav Yadav and Dalimss News Desk bylines, each linked to the official notice it is based on.",
    introLink: {
      label: "Varanasi civic updates tracker",
      href: "/varanasi-news/civic-updates",
    },
    canonicalPath: "/varanasi-news",
    feedPath: "/varanasi/feed.xml",
    keywords: ["Varanasi", "Banaras", "Kashi", "वाराणसी", "बनारस"],
    backgroundLinks: [
      { label: "Varanasi civic updates tracker", href: "/varanasi-news/civic-updates" },
      { label: "BHU news hub", href: "/bhu-news" },
      { label: "Kashi Vishwanath news", href: "/kashi-vishwanath-news" },
      { label: "Varanasi airport news", href: "/varanasi-airport-news" },
      { label: "Varanasi infrastructure", href: "/varanasi-infrastructure" },
      { label: "Stories by Saurav Yadav", href: "/author/saurav-yadav" },
      { label: "Purvanchal news in Hindi", href: "/purvanchal-news" },
      { label: "Education coverage", href: "/category/education" },
      { label: "Corrections policy", href: "/corrections-policy" },
    ],
    faqs: [
      {
        question: "Where can I read Varanasi news today in English?",
        answer:
          "This page lists the newest Varanasi stories from Dalimss News first. The Today in Varanasi block at the top shows the latest stories filed in the last 24 hours with their time in IST, and the page updates as new reports are published.",
      },
      {
        question: "Is Banaras or Kashi news included on this page?",
        answer:
          "Yes. Banaras, Benares and Kashi are other names for Varanasi, so all Dalimss News reporting from the city and Varanasi district appears here.",
      },
      {
        question: "Where can I check Varanasi route diversions and traffic restrictions today?",
        answer:
          "Traffic diversions, VIP movement advisories and road closures are reported as separate stories on this page, and the Varanasi civic updates tracker at dalimss.news/varanasi-news/civic-updates collects them with the date and the official police or district order.",
      },
      {
        question: "Are schools closed in Varanasi today?",
        answer:
          "School closure and timing orders from the Varanasi district administration and the Basic Shiksha Adhikari are reported on this page on the day they are issued and listed in the civic updates tracker. Always check the date of the order before relying on it.",
      },
      {
        question: "Who reports Varanasi news for Dalimss News?",
        answer:
          "Dalimss News Varanasi files its stories from the Dalimss News office in Sigra, Varanasi, under the Saurav Yadav and Dalimss News Desk bylines. Each story names and links the official notice, order or press note it is based on.",
      },
      {
        question: "How can a Varanasi news tip or correction be sent?",
        answer:
          "Email editor@dalimss.news or call +91 95194 51993 with the article link and any documents. Verified corrections are made on the story itself under the corrections policy.",
      },
    ],
  },
  gurugram: {
    slug: "gurugram",
    cityTodayName: "Gurugram",
    cityTodayLimit: 12,
    cityTodayDated: true,
    place: {
      name: "Gurugram",
      alternateName: ["Gurgaon"],
      containedIn: "Haryana",
    },
    title: "Gurugram News",
    titleHi: "गुरुग्राम समाचार",
    seoTitle: "Gurugram (Gurgaon) News Today: Latest Updates | Dalimss News",
    h1: "Gurugram (Gurgaon) News Today",
    description:
      "Gurugram (Gurgaon) news today from Dalimss News: MCG, GMDA, traffic, police, courts, power cuts, AQI, Metro and property orders, updated through the day.",
    intro:
      "Gurugram news today, newest first: Dalimss News reports MCG and GMDA decisions, traffic advisories, police and court orders, DHBVN power cuts, air quality, Metro and RRTS updates and HRERA property orders from official notices. Gurgaon, the city's former name, is covered here too. Stories are filed by our Gurugram desk under the Ajay Verma and Dalimss News Desk bylines.",
    introLink: {
      label: "Gurugram civic updates tracker",
      href: "/gurugram-news/civic-updates",
    },
    canonicalPath: "/gurugram-news",
    feedPath: "/gurugram/feed.xml",
    keywords: ["Gurugram", "Gurgaon", "Cyber City", "Haryana", "गुरुग्राम"],
    backgroundLinks: [
      { label: "Gurugram civic updates tracker", href: "/gurugram-news/civic-updates" },
      { label: "Gurugram University exams and results", href: "/education/gurugram-university" },
      { label: "Gurugram jobs", href: "/jobs/gurugram" },
      { label: "Stories by Ajay Verma", href: "/author/ajay-verma" },
      { label: "Business coverage", href: "/category/business" },
      { label: "India headlines", href: "/category/india" },
      { label: "Contact newsroom", href: "/contact" },
    ],
    faqs: [
      {
        question: "Where can I read Gurugram news today?",
        answer:
          "This page lists the newest Gurugram stories from Dalimss News first. The Today in Gurugram block at the top shows every story filed in the last 24 hours with its time in IST, and the page updates as new reports are published.",
      },
      {
        question: "Is Gurgaon news included on this page?",
        answer:
          "Yes. Gurgaon is the city's former name, and Dalimss News treats Gurugram and Gurgaon as the same coverage area, so all those reports appear here.",
      },
      {
        question: "What Gurugram topics are tracked here?",
        answer:
          "The hub follows the Municipal Corporation of Gurugram (MCG), the Gurugram Metropolitan Development Authority (GMDA), Gurugram Traffic Police and Gurugram Police, court orders, DHBVN power cuts, water supply, HSVP and HRERA property orders, district school orders, air quality, Metro and RRTS projects and neighbourhood issues.",
      },
      {
        question: "Where can I check Gurugram traffic, power and civic notices?",
        answer:
          "The Gurugram civic updates tracker at dalimss.news/gurugram-news/civic-updates collects traffic and challan updates, MCG and GMDA orders, power and water notices, air quality and property notices, each linked to the official order.",
      },
      {
        question: "Who reports Gurugram news for Dalimss News?",
        answer:
          "Gurugram stories are filed by the Dalimss News Gurugram desk under the Ajay Verma and Dalimss News Desk bylines. Each story links the official notice, order or press note it is based on.",
      },
      {
        question: "How can a Gurugram correction or news tip be sent?",
        answer:
          "Email editor@dalimss.news with the article link and supporting documents, or follow the corrections policy page. Verified corrections are made on the story itself.",
      },
    ],
  },
  bhu: {
    slug: "bhu",
    title: "BHU News",
    titleHi: "बीएचयू समाचार",
    description:
      "Latest Banaras Hindu University updates, admissions, campus notices, student issues, research, events and education reporting from Varanasi.",
    canonicalPath: "/bhu-news",
    specificTopic: true,
    keywords: ["BHU", "Banaras Hindu University", "Benaras Hindu University", "बीएचयू"],
    backgroundLinks: [
      { label: "Education news", href: "/category/education" },
      { label: "Varanasi news", href: "/varanasi-news" },
      { label: "Editorial standards", href: "/editorial-policy" },
    ],
    faqs: [
      {
        question: "What BHU updates are covered?",
        answer:
          "Coverage includes admissions, exams, campus administration, research, student issues, events and public notices related to BHU.",
      },
      {
        question: "Does Dalimss News link to official BHU notices?",
        answer:
          "When available, articles should link or refer to official notices, institutional statements, documents or on-ground reporting.",
      },
      {
        question: "Where can students send campus tips?",
        answer:
          "Students can contact the newsroom through the Dalimss News contact page with documents, photos or detailed context.",
      },
    ],
  },
  "varanasi-infrastructure": {
    slug: "varanasi-infrastructure",
    title: "Varanasi Infrastructure News",
    description:
      "Updates on roads, bridges, transport, airport connectivity, civic works, smart city projects and public infrastructure in Varanasi and Eastern Uttar Pradesh.",
    canonicalPath: "/varanasi-infrastructure",
    specificTopic: true,
    keywords: ["Varanasi infrastructure", "Varanasi Development Authority", "VDA"],
    localKeywords: ["road", "bridge", "metro", "transport", "smart city", "flyover", "railway", "underpass"],
    backgroundLinks: [
      { label: "Varanasi news", href: "/varanasi-news" },
      { label: "Uttar Pradesh news", href: "/category/uttar-pradesh" },
      { label: "Corrections policy", href: "/corrections-policy" },
    ],
    faqs: [
      {
        question: "Which infrastructure stories are included?",
        answer:
          "This hub includes roads, bridges, transport, civic utilities, public works, airport links and major project updates affecting Varanasi residents.",
      },
      {
        question: "Why does source attribution matter for project updates?",
        answer:
          "Infrastructure reports often rely on tenders, official orders, agency statements and site verification, so clear reporting basis helps readers assess accuracy.",
      },
      {
        question: "How current are the project updates?",
        answer:
          "The hub updates automatically when relevant reports are published, updated or corrected.",
      },
    ],
  },
  "kashi-vishwanath": {
    slug: "kashi-vishwanath",
    title: "Kashi Vishwanath News",
    titleHi: "काशी विश्वनाथ समाचार",
    description:
      "Kashi Vishwanath Temple and corridor updates covering pilgrim facilities, administration, festivals, tourism, security and civic arrangements in Varanasi.",
    canonicalPath: "/kashi-vishwanath-news",
    specificTopic: true,
    keywords: ["Kashi Vishwanath", "Vishwanath Temple", "Vishwanath Dham", "Vishwanath corridor", "Vishwanath mandir", "काशी विश्वनाथ"],
    backgroundLinks: [
      { label: "Varanasi news", href: "/varanasi-news" },
      { label: "Culture coverage", href: "/category/entertainment" },
      { label: "Contact newsroom", href: "/contact" },
    ],
    faqs: [
      {
        question: "What Kashi Vishwanath updates appear here?",
        answer:
          "This hub includes temple administration, corridor updates, festivals, pilgrim services, tourism advisories, security arrangements and civic facilities.",
      },
      {
        question: "Are festival advisories included?",
        answer:
          "Yes. Relevant advisories, crowd management updates and public notices are grouped here when reported by Dalimss News.",
      },
      {
        question: "How are temple-related reports verified?",
        answer:
          "Reports should be based on official notices, administration statements, eyewitness accounts or Dalimss News on-ground reporting.",
      },
    ],
  },
  "varanasi-airport": {
    slug: "varanasi-airport",
    title: "Varanasi Airport News",
    description:
      "Lal Bahadur Shastri International Airport updates, flight changes, expansion plans, passenger advisories and airport connectivity reports.",
    canonicalPath: "/varanasi-airport-news",
    specificTopic: true,
    keywords: ["Varanasi Airport", "Lal Bahadur Shastri Airport", "Lal Bahadur Shastri International Airport", "Babatpur Airport"],
    localKeywords: ["airport", "flight", "airline"],
    backgroundLinks: [
      { label: "Varanasi infrastructure", href: "/varanasi-infrastructure" },
      { label: "Varanasi news", href: "/varanasi-news" },
      { label: "Uttar Pradesh news", href: "/category/uttar-pradesh" },
    ],
    faqs: [
      {
        question: "What airport updates are tracked?",
        answer:
          "This hub tracks flight advisories, expansion plans, connectivity, passenger facilities, weather disruptions and official airport notices.",
      },
      {
        question: "Does this page replace airline alerts?",
        answer:
          "No. Readers should confirm flight status with their airline or airport authority; Dalimss News reports verified public updates and context.",
      },
      {
        question: "How are airport stories sourced?",
        answer:
          "Airport stories should cite or refer to official statements, passenger advisories, airline updates or verified reporting by Dalimss News.",
      },
    ],
  },
};

export function getTopicHubBySlug(slug: string) {
  return TOPIC_HUBS[slug];
}

/**
 * Lightweight hub match fields. `content` is excluded so hub SSR does not
 * run unindexed full-table scans. `excerpt` maps to stored metaDescription;
 * `metaKeywords` maps to tags and focusKeyword.
 */
export type TopicHubMatchArticle = {
  language?: string | null;
  title?: string | null;
  slug?: string | null;
  excerpt?: string | null;
  metaDescription?: string | null;
  metaKeywords?: string | null;
  category?: string | null;
  tags?: string | null;
  focusKeyword?: string | null;
};

function topicHubHaystack(article: TopicHubMatchArticle): string {
  return [
    article.title,
    article.slug,
    article.excerpt,
    article.metaDescription,
    article.metaKeywords,
    article.category,
    article.tags,
    article.focusKeyword,
  ]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join("\n")
    .toLowerCase();
}

const TOPIC_LOCATION_KEYWORDS = ["Varanasi", "Banaras", "Kashi", "Babatpur", "वाराणसी", "बनारस"];
const LEFT_BOUNDARIES = [" ", ",", "-", "(", '"', "/", ":"];
const RIGHT_BOUNDARIES = [" ", ",", "-", ")", '"', ".", ":", ";", "'", "’", "?", "!"];

function isTopicAcronym(keyword: string): boolean {
  const value = keyword.toLowerCase();
  return value === "bhu" || value === "vda";
}

function containsAcronym(text: string, keyword: string): boolean {
  const value = keyword.toLowerCase();
  const lower = text.toLowerCase();
  if (lower === value) return true;
  let index = lower.indexOf(value);
  while (index !== -1) {
    const left = index === 0 || LEFT_BOUNDARIES.indexOf(lower.charAt(index - 1)) !== -1;
    const next = index + value.length;
    const right = next === lower.length || RIGHT_BOUNDARIES.indexOf(lower.charAt(next)) !== -1;
    if (left && right) return true;
    index = lower.indexOf(value, index + 1);
  }
  return false;
}

function specificTopicFields(article: TopicHubMatchArticle): string[] {
  return [article.title, article.excerpt, article.metaDescription, article.metaKeywords, article.tags, article.focusKeyword]
    .filter((part): part is string => Boolean(part && part.trim()));
}

function specificTopicContains(fields: string[], keyword: string): boolean {
  const value = keyword.toLowerCase();
  return fields.some((field) => isTopicAcronym(keyword)
    ? containsAcronym(field, keyword)
    : field.toLowerCase().includes(value));
}

/** True when a lightweight field contains one of the hub keywords. */
export function articleMatchesTopicHub(
  hub: TopicHubConfig,
  article: TopicHubMatchArticle
): boolean {
  if (article.language === "hi") return false;
  if (hub.specificTopic) {
    // Current editorial fields only: some legacy URLs describe an earlier story.
    const fields = specificTopicFields(article);
    if (!fields.length) return false;
    if (hub.keywords.some((keyword) => specificTopicContains(fields, keyword))) return true;
    if (!hub.localKeywords?.length) return false;
    return (
      TOPIC_LOCATION_KEYWORDS.some((keyword) => specificTopicContains(fields, keyword)) &&
      hub.localKeywords.some((keyword) => specificTopicContains(fields, keyword))
    );
  }
  const haystack = topicHubHaystack(article);
  if (!haystack) return false;
  return hub.keywords.some((keyword) => haystack.includes(keyword.toLowerCase()));
}

/**
 * Prisma OR clauses for one hub keyword. Title, slug, excerpt
 * (metaDescription), tags, focusKeyword, and category only.
 */
export function topicHubKeywordWhere(keyword: string) {
  const slugKeyword = keyword.replace(/\s+/g, "-");
  return [
    { title: { contains: keyword, mode: "insensitive" as const } },
    { slug: { contains: slugKeyword, mode: "insensitive" as const } },
    { metaDescription: { contains: keyword, mode: "insensitive" as const } },
    { tags: { contains: keyword, mode: "insensitive" as const } },
    { focusKeyword: { contains: keyword, mode: "insensitive" as const } },
    { category: { contains: keyword, mode: "insensitive" as const } },
  ];
}

type TopicFilter = {
  contains?: string;
  equals?: string;
  startsWith?: string;
  endsWith?: string;
  mode: "insensitive";
};
type SpecificTopicField = "title" | "metaDescription" | "tags" | "focusKeyword";
type TopicCondition = {
  [key in SpecificTopicField]?: TopicFilter;
} & {
  AND?: TopicCondition[];
  OR?: TopicCondition[];
};

function specificTopicKeywordWhere(keyword: string): TopicCondition[] {
  const fields: SpecificTopicField[] = ["title", "metaDescription", "tags", "focusKeyword"];
  const result: TopicCondition[] = [];
  for (const field of fields) {
    const filter = (f: Omit<TopicFilter, "mode">): TopicCondition => ({
      [field]: { ...f, mode: "insensitive" as const },
    });
    if (!isTopicAcronym(keyword)) {
      result.push(filter({ contains: keyword }));
      continue;
    }
    result.push({
      AND: [
        { OR: [
          filter({ equals: keyword }),
          filter({ startsWith: keyword }),
          ...LEFT_BOUNDARIES.map((d) => filter({ contains: d + keyword })),
        ] },
        { OR: [
          filter({ equals: keyword }),
          filter({ endsWith: keyword }),
          ...RIGHT_BOUNDARIES.map((d) => filter({ contains: keyword + d })),
        ] },
      ],
    });
  }
  return result;
}

export function topicHubArticleWhere(hub: TopicHubConfig) {
  const keywordWhere = (keyword: string) =>
    hub.specificTopic ? specificTopicKeywordWhere(keyword) : topicHubKeywordWhere(keyword);
  const keywords = hub.keywords.flatMap((keyword) => keywordWhere(keyword));
  const local = hub.localKeywords?.length
    ? [{
        AND: [
          { OR: TOPIC_LOCATION_KEYWORDS.flatMap((keyword) => keywordWhere(keyword)) },
          { OR: (hub.localKeywords || []).flatMap((keyword) => keywordWhere(keyword)) },
        ],
      }]
    : [];
  return {
    AND: [
      { NOT: { language: "hi" } },
      { slug: listingSlugNotIn() },
      ...(local.length
        ? [{ OR: [...keywords, ...local] }]
        : [{ OR: keywords }]),
    ],
  };
}

/** Contextual links only when the headline itself names the local topic. */
export function localTopicLinksForHeadline(article: TopicHubMatchArticle): { href: string; label: string }[] {
  if (article.language === "hi" || !article.title) return [];
  const title = article.title.toLowerCase();
  return Object.values(TOPIC_HUBS)
    .filter((hub) => {
      if (!hub.specificTopic || !articleMatchesTopicHub(hub, article)) return false;
      if (hub.keywords.some((keyword) => specificTopicContains([title], keyword))) return true;
      const local = TOPIC_LOCATION_KEYWORDS.some((keyword) => title.includes(keyword.toLowerCase()));
      return local && Boolean(hub.localKeywords?.some((keyword) => title.includes(keyword.toLowerCase())));
    })
    .slice(0, 2)
    .map((hub) => ({ href: hub.canonicalPath, label: hub.title }));
}

/**
 * Hub paths whose keywords appear in the article. Hindi stories are excluded
 * because the hub query itself skips `language: "hi"`.
 * Matching is the same case-insensitive contains check the page uses, done
 * in memory so publish does not run another database scan.
 */
export function topicHubPathsForArticle(article: TopicHubMatchArticle): string[] {
  return Object.values(TOPIC_HUBS)
    .filter((hub) => articleMatchesTopicHub(hub, article))
    .map((hub) => hub.canonicalPath);
}

/** Latest lastmod among articles that belong on this hub, else `fallback`. */
export function latestTopicHubLastMod(
  hub: TopicHubConfig,
  articles: Array<TopicHubMatchArticle & { lastmod?: Date | null }>,
  fallback: Date | null = null
): Date | null {
  let latest: Date | null = null;
  for (const article of articles) {
    if (!articleMatchesTopicHub(hub, article) || !article.lastmod) continue;
    if (!latest || article.lastmod.getTime() > latest.getTime()) {
      latest = article.lastmod;
    }
  }
  return latest || fallback;
}

export function makeTopicHubServerSideProps(
  slug: string
): GetServerSideProps<TopicHubProps> {
  return async (context) => {
    const hub = getTopicHubBySlug(slug);

    if (!hub) return { notFound: true };

    const page = parsePageParam(context.query.page);
    if (page === null) return { notFound: true };
    if (page === 1 && context.query.page !== undefined) {
      return { redirect: { destination: hub.canonicalPath, permanent: true } };
    }

    const articleWhere = topicHubArticleWhere(hub);

    try {
      const totalCount = await prisma.article.count({ where: articleWhere });
      const totalPages = listingTotalPages(totalCount, TOPIC_HUB_PAGE_SIZE);
      if (!isListingPageInRange(page, totalCount, TOPIC_HUB_PAGE_SIZE)) {
        return { notFound: true };
      }

      const { skip, take } = listingWindow(page, TOPIC_HUB_PAGE_SIZE);
      // Fetch a small buffer on page 1 so expired soft-pins can be dropped
      // without leaving holes, then trim back to the page size.
      const fetchTake = page === 1 ? take + 8 : take;
      const requestedAt = new Date();
      const cityTodayRowsPromise = hub.cityTodayName
        ? prisma.article.findMany({
            where: articleWhere,
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: hub.cityTodayLimit ?? CITY_TODAY_STORY_LIMIT,
            select: { slug: true, title: true, createdAt: true },
          })
        : Promise.resolve([]);
      const [articles, latestRows, newest, cityTodayRows] = await Promise.all([
        prisma.article.findMany({
          where: articleWhere,
          // Publication order: do not let a re-edit of an old festival guide
          // float above fresh local reporting.
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip,
          take: fetchTake,
          select: {
            id: true,
            slug: true,
            title: true,
            content: true,
            mediaUrl: true,
            mediaType: true,
            readTimeInMinutes: true,
            category: true,
            customAuthor: true,
            createdAt: true,
          },
        }),
        prisma.article.findMany({
          where: hub.specificTopic
            ? articleWhere
            : {
                AND: [
                  { NOT: { language: "hi" } },
                  { slug: listingSlugNotIn() },
                  {
                    OR: hub.keywords.flatMap((keyword) => [
                      { category: { contains: keyword, mode: "insensitive" as const } },
                      { slug: { contains: keyword.replace(/\s+/g, "-"), mode: "insensitive" as const } },
                    ]),
                  },
                ],
              },
          select: { slug: true, title: true, createdAt: true },
          orderBy: [{ createdAt: "desc" }, { slug: "asc" }],
          take: 12,
        }),
        prisma.article.findFirst({
          where: articleWhere,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          select: { createdAt: true, updatedAt: true },
        }),
        cityTodayRowsPromise,
      ]);

      const cityToday = hub.cityTodayName
        ? buildCityTodayBlock({
            cityName: hub.cityTodayName,
            now: requestedAt,
            limit: hub.cityTodayLimit ?? CITY_TODAY_STORY_LIMIT,
            dated: Boolean(hub.cityTodayDated),
            stories: cityTodayRows.map((row) => ({
              slug: row.slug,
              title: cleanHubListingTitle(row.title),
              publishedAt: row.createdAt,
            })),
          })
        : null;

      const ordered =
        page === 1 ? applyListingPins(articles).slice(0, take) : articles;

      const serializedArticles: Article[] = ordered.map((article) =>
        toListingArticle(article, { cleanTitle: true })
      );

      setPublicPageCache(
        context.req,
        context.res,
        listingHtmlCacheTag(hub.canonicalPath)
      );
      return {
        props: {
          hub,
          articles: serializedArticles,
          latestUpdate:
            newest?.updatedAt.toISOString() ||
            newest?.createdAt.toISOString() ||
            null,
          latestArticles: latestStories(latestRows).map(({ slug, title }) => ({
            slug,
            title: cleanHubListingTitle(title),
          })),
          cityToday,
          page,
          totalPages,
        },
      };
    } catch (error) {
      console.error(`Error fetching topic hub ${slug}:`, error);
      if (process.env.DATABASE_URL) throw error;
      if (page > 1) return { notFound: true };
      return {
        props: {
          hub,
          articles: [],
          latestUpdate: null,
          latestArticles: [],
          cityToday: null,
          page: 1,
          totalPages: 0,
        },
      };
    }
  };
}
