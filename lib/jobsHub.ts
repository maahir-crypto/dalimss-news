import type { GetServerSideProps } from "next";
import prisma from "@/lib/prisma";
import { listingSlugNotIn } from "@/lib/listingExclusions";
import { listingExcerpt } from "@/lib/pagination";
import { cleanHubListingTitle } from "@/lib/listingTitle";
import {
  listingHtmlCacheTag,
  setPublicPageCache,
} from "@/lib/publicCache";
import { canonicalAuthorName } from "@/lib/seo";
import { storyTagList, type AppCtaStory } from "@/lib/appCta";
import type { Article } from "@/types";

export const JOBS_PAGE_SIZE = 30;
export const JOBS_PATH = "/jobs";
export const JOBS_VARANASI_PATH = "/jobs/varanasi";
export const JOBS_GURUGRAM_PATH = "/jobs/gurugram";

export type JobsHubCity = "varanasi" | "gurugram" | null;

export type JobsHubProps = {
  city: JobsHubCity;
  articles: Article[];
  totalCount: number;
  latestIso: string | null;
};

const JOB_TAGS = new Set([
  "jobs",
  "local-jobs",
  "sarkari-jobs",
  "rojgar-mela",
  "vacancy",
  "recruitment",
]);

const JOB_TOKENS = [
  "jobs",
  "job",
  "vacancy",
  "vacancies",
  "recruitment",
  "rojgar",
  "sarkari",
  "naukri",
  "bharti",
  "walk-in",
  "hiring",
  "भर्ती",
  "नौकरी",
  "रोजगार",
];

const JOB_PATTERN =
  /\b(jobs?|vacanc(?:y|ies)|recruitment|rojgar(?:[\s-]?mela)?|sarkari|naukri|bharti|walk[\s-]?in|hiring|openings?)\b|भर्ती|नौकरी|रिक्ति|रोजगार/i;

export type JobsMatchRow = AppCtaStory & {
  metaDescription?: string | null;
  focusKeyword?: string | null;
};

export function jobsTokenWhere() {
  return JOB_TOKENS.flatMap((token) => [
    { title: { contains: token, mode: "insensitive" as const } },
    { slug: { contains: token.replace(/\s+/g, "-"), mode: "insensitive" as const } },
    { tags: { contains: token, mode: "insensitive" as const } },
    { category: { contains: token, mode: "insensitive" as const } },
    { focusKeyword: { contains: token, mode: "insensitive" as const } },
    { metaDescription: { contains: token, mode: "insensitive" as const } },
  ]);
}

export function jobsArticleWhere() {
  return {
    AND: [{ slug: listingSlugNotIn() }, { OR: jobsTokenWhere() }],
  };
}

function jobsHaystack(article: JobsMatchRow): string {
  return [
    article.title,
    (article.slug || "").replace(/-/g, " "),
    article.category,
    article.tags,
    article.metaDescription,
    article.focusKeyword,
  ]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join("\n");
}

export function matchesJobsStory(article: JobsMatchRow): boolean {
  if (storyTagList(article.tags).some((tag) => JOB_TAGS.has(tag))) return true;
  return JOB_PATTERN.test(jobsHaystack(article));
}

export function matchesJobsCity(
  article: JobsMatchRow,
  city: JobsHubCity
): boolean {
  if (!city) return true;
  const hay = jobsHaystack(article).toLowerCase();
  if (city === "varanasi") {
    return (
      /\b(varanasi|banaras|kashi)\b/.test(hay) ||
      /वाराणसी|बनारस|काशी/.test(hay)
    );
  }
  return (
    /\b(gurugram|gurgaon)\b/.test(hay) || /गुरुग्राम|गुड़गांव|गुडगाँव/.test(hay)
  );
}

export function jobsHubPath(city: JobsHubCity): string {
  if (city === "varanasi") return JOBS_VARANASI_PATH;
  if (city === "gurugram") return JOBS_GURUGRAM_PATH;
  return JOBS_PATH;
}

export function jobsHubCopy(city: JobsHubCity) {
  if (city === "varanasi") {
    return {
      seoTitle: "Varanasi jobs, Banaras naukri and rojgar mela | Dalimss News",
      h1: "Varanasi jobs and Banaras naukri",
      description:
        "Local jobs Varanasi, Banaras naukri, sarkari naukri and Varanasi rojgar mela news from Dalimss News, with Local Jobs in the Dalimss News app.",
      intro:
        "Newest Varanasi jobs first, including Banaras naukri notices, sarkari naukri updates and Varanasi rojgar mela dates. Open Local Jobs in the Dalimss News app for the bilingual board covering local jobs Varanasi and Gurugram.",
    };
  }
  if (city === "gurugram") {
    return {
      seoTitle: "Gurugram jobs, Gurgaon walk-in jobs, vacancies | Dalimss News",
      h1: "Gurugram jobs and Gurgaon walk-in jobs",
      description:
        "Gurugram jobs, Gurgaon walk-in jobs, Haryana jobs and Gurugram vacancies from Dalimss News, with Local Jobs in the Dalimss News app.",
      intro:
        "Newest Gurugram jobs first: Gurugram vacancies, Gurgaon walk-in jobs and Haryana jobs from official notices. Open Local Jobs in the Dalimss News app for the bilingual board covering Varanasi and Gurugram.",
    };
  }
  return {
    seoTitle: "Local jobs: Varanasi jobs and Gurugram jobs | Dalimss News",
    h1: "Local jobs in Varanasi and Gurugram",
    description:
      "Local jobs, Varanasi jobs, Gurugram jobs, Banaras naukri and rojgar mela news from Dalimss News, plus Local Jobs in the Dalimss News app.",
    intro:
      "Newest local jobs first: Varanasi jobs, Gurugram jobs, sarkari naukri, rojgar mela dates and walk-in interviews. Open Local Jobs in the Dalimss News app for a bilingual board with 150+ live listings.",
  };
}

export const JOBS_HUB_FAQS: Record<
  "all" | "varanasi" | "gurugram",
  { question: string; answer: string }[]
> = {
  all: [
    {
      question: "Where can I find local jobs in Varanasi and Gurugram?",
      answer:
        "This page lists published Dalimss News stories on Varanasi jobs, Gurugram jobs, vacancies, recruitment and rojgar mela dates. The Dalimss News app also has Local Jobs, a bilingual English and Hindi board with 150+ live listings.",
    },
    {
      question: "Does Dalimss News charge a fee to apply for Local Jobs?",
      answer:
        "No. Local Jobs in the Dalimss News app is free to browse. Applying uses free Google or Apple sign-in.",
    },
    {
      question: "What does the Verified by Dalimss News badge mean?",
      answer:
        "The badge appears on vetted employers in the Local Jobs board. Always read the original notice linked in each news story before you apply.",
    },
  ],
  varanasi: [
    {
      question: "Where can I find Varanasi jobs and Banaras naukri today?",
      answer:
        "This page lists published Dalimss News stories on Varanasi jobs, local jobs Varanasi, sarkari naukri and Varanasi rojgar mela dates. Local Jobs in the Dalimss News app can be opened with the Varanasi city filter.",
    },
    {
      question: "Are Banaras naukri or Kashi job notices included?",
      answer:
        "Yes. Banaras and Kashi are other names for Varanasi, so Banaras naukri and Kashi recruitment stories appear here when Dalimss News has published them.",
    },
    {
      question: "How do I apply through the Dalimss News app?",
      answer:
        "Install the free Dalimss News app, open Local Jobs, and sign in with Google or Apple.",
    },
  ],
  gurugram: [
    {
      question: "Where can I find Gurugram jobs and Gurugram vacancies today?",
      answer:
        "This page lists published Dalimss News stories on Gurugram jobs, Gurugram vacancies and Gurgaon walk-in jobs. Gurgaon is the city's former name. Local Jobs in the Dalimss News app can be opened with the Gurugram city filter.",
    },
    {
      question: "Does this page include Haryana jobs and walk-in interviews?",
      answer:
        "Yes. Haryana jobs and Gurgaon walk-in jobs appear here when Dalimss News has published those notices, along with healthcare, teaching, IT, hospitality, real estate and government or PSU openings.",
    },
    {
      question: "How do I apply through the Dalimss News app?",
      answer:
        "Install the free Dalimss News app, open Local Jobs, and sign in with Google or Apple.",
    },
  ],
};

export function jobsFaqs(city: JobsHubCity) {
  if (city === "varanasi") return JOBS_HUB_FAQS.varanasi;
  if (city === "gurugram") return JOBS_HUB_FAQS.gurugram;
  return JOBS_HUB_FAQS.all;
}

function toJobsListing(article: {
  id: number;
  slug: string;
  title: string;
  content: string;
  mediaUrl: string | null;
  mediaType: string | null;
  readTimeInMinutes: number;
  category: string | null;
  customAuthor: string | null;
  createdAt: Date;
  language: string;
}): Article {
  return {
    id: article.id,
    slug: article.slug,
    title: cleanHubListingTitle(article.title),
    content: listingExcerpt(article.content),
    mediaUrl: article.mediaUrl,
    mediaType: article.mediaType as Article["mediaType"],
    createdAt: article.createdAt.toISOString(),
    authorName: canonicalAuthorName(article.customAuthor || "Dalimss News Desk"),
    authorAvatarUrl: "",
    readTimeInMinutes: article.readTimeInMinutes,
    claps: 0,
    commentsCount: 0,
    category: article.category,
    language: article.language,
  };
}

export async function loadJobsHub(city: JobsHubCity): Promise<JobsHubProps> {
  const candidates = await prisma.article.findMany({
    where: jobsArticleWhere(),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 400,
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
      language: true,
      tags: true,
      metaDescription: true,
      focusKeyword: true,
    },
  });

  const matching = candidates.filter(
    (row) => matchesJobsStory(row) && matchesJobsCity(row, city)
  );
  const articles = matching.slice(0, JOBS_PAGE_SIZE).map(toJobsListing);
  return {
    city,
    articles,
    totalCount: matching.length,
    latestIso: matching[0]?.createdAt.toISOString() || null,
  };
}

export function makeJobsHubServerSideProps(
  city: JobsHubCity
): GetServerSideProps<JobsHubProps> {
  return async (context) => {
    const path = jobsHubPath(city);
    try {
      const props = await loadJobsHub(city);
      setPublicPageCache(context.req, context.res, listingHtmlCacheTag(path));
      return { props };
    } catch (error) {
      console.error(`Error fetching jobs hub ${path}:`, error);
      if (process.env.DATABASE_URL) throw error;
      return {
        props: { city, articles: [], totalCount: 0, latestIso: null },
      };
    }
  };
}

export function jobsPathsForArticle(article: JobsMatchRow): string[] {
  if (!matchesJobsStory(article)) return [];
  const paths = [JOBS_PATH];
  if (matchesJobsCity(article, "varanasi")) paths.push(JOBS_VARANASI_PATH);
  if (matchesJobsCity(article, "gurugram")) paths.push(JOBS_GURUGRAM_PATH);
  return paths;
}
