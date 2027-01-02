import prisma from "@/lib/prisma";
import { listingSlugNotIn } from "@/lib/listingExclusions";
import { decodeEntities } from "@/lib/decodeEntities";
import { loadPriceHubCandidates } from "@/lib/priceHubData";
import { PRICE_INDEX, priceHubSummaries } from "@/lib/priceHubs";
import {
  renderPriceGuideSection,
  selectPriceGuides,
} from "@/lib/llmsPriceGuides";
import {
  CIVIC_UPDATES_DATASET_LLMS_BULLET,
  GURUGRAM_CIVIC_UPDATES_DATASET_LLMS_BULLET,
  CIVIC_UPDATES_LLMS_BULLET,
} from "@/lib/civicUpdatesCopy";
import {
  SITE_URL,
  articleMetaDescription,
  canonicalArticleSlug,
} from "@/lib/seo";
import { LLMS_CITY_COVERAGE } from "@/lib/llmsDocument";

const LLMS_FULL_INTRO = `# Dalimss News

Dalimss News is an Indian digital news publication specialising in Varanasi, Eastern Uttar Pradesh and Gurugram reporting.

## About and policies

- About: ${SITE_URL}/about
- Masthead: ${SITE_URL}/masthead
- Fact-checking: ${SITE_URL}/fact-checking
- Ownership: ${SITE_URL}/ownership
- Authors: ${SITE_URL}/authors
- Editorial policy: ${SITE_URL}/editorial-policy
- Corrections policy: ${SITE_URL}/corrections-policy
- Contact: ${SITE_URL}/contact
- Privacy policy: ${SITE_URL}/privacy-policy
- Terms and conditions: ${SITE_URL}/terms-and-conditions

## Sections

- Varanasi News: ${SITE_URL}/varanasi-news. Latest verified Varanasi and Banaras news.
- Purvanchal News: ${SITE_URL}/purvanchal-news. Hindi news and official-source utility updates from 16 Purvanchal districts.
${CIVIC_UPDATES_LLMS_BULLET}
${CIVIC_UPDATES_DATASET_LLMS_BULLET}
- Gurugram News: ${SITE_URL}/gurugram-news. Latest verified Gurugram (Gurgaon) news.
${GURUGRAM_CIVIC_UPDATES_DATASET_LLMS_BULLET}
- BHU News: ${SITE_URL}/bhu-news
- Varanasi Infrastructure: ${SITE_URL}/varanasi-infrastructure
- Kashi Vishwanath News: ${SITE_URL}/kashi-vishwanath-news
- Varanasi Airport News: ${SITE_URL}/varanasi-airport-news
- Uttar Pradesh: ${SITE_URL}/category/uttar-pradesh
- Education: ${SITE_URL}/category/education. Exam and board pages: ${SITE_URL}/education/board-exams, /education/cbse, /education/up-board, /education/neet, /education/jee, /education/cuet, /education/ugc-net, /education/scholarships, /education/admit-cards.
- Technology: ${SITE_URL}/category/technology. Latest technology news from India, including official price lists.
- Automotive: ${SITE_URL}/category/automotive. Latest car and bike news from India, including official price lists.
- Lifestyle: ${SITE_URL}/category/lifestyle
- World: ${SITE_URL}/category/world
- OTT: ${SITE_URL}/ott
- Hindi News: ${SITE_URL}/hindi
- Local jobs: ${SITE_URL}/jobs, ${SITE_URL}/jobs/varanasi and ${SITE_URL}/jobs/gurugram
- Dalimss News app: ${SITE_URL}/app
- Articles: ${SITE_URL}/articles

## Dalimss News App

Dalimss News is a free Indian hyperlocal news app delivering 60-word local news updates with sources in English and Hindi across 700+ Indian districts, with dedicated Varanasi and Gurugram desks, a bilingual Local Jobs board (150+ live listings), power cut alerts and official notices.

- App overview page: ${SITE_URL}/app
- Web app: https://app.dalimss.news
- Android (Google Play): https://play.google.com/store/apps/details?id=com.dalimss.dalimss_news
- iOS (Apple App Store): https://apps.apple.com/in/app/dalimss-news/id6846127204
- Store chart milestones: Reached No. 29 on India's Apple App Store News chart on 1 January 2027 (top 30) and No. 77 in News & Magazines on Google Play India on 30 December 2026 (top 100). Milestone report: ${SITE_URL}/articles/dalimss-news-app-app-store-news-chart-60-india`;

interface ArticleLineSource {
  slug: string;
  title: string;
  content: string;
  metaDescription: string | null;
  createdAt: Date;
}

function isPublicSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-+[a-z0-9]+)*$/.test(slug);
}

function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

/** Calendar date in India Standard Time, YYYY-MM-DD. */
export function formatIsoDateIST(value: Date): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
  const year = parts.find((part) => part.type === "year")?.value || "0000";
  const month = parts.find((part) => part.type === "month")?.value || "01";
  const day = parts.find((part) => part.type === "day")?.value || "01";
  return `${year}-${month}-${day}`;
}

function articleLine(article: ArticleLineSource): string | null {
  const slug = canonicalArticleSlug(article.slug);
  if (!isPublicSlug(slug)) return null;
  const title = oneLine(decodeEntities(article.title))
    .replace(/\[/g, "(")
    .replace(/\]/g, ")");
  if (!title) return null;
  const description =
    oneLine(
      articleMetaDescription({
        metaDescription: article.metaDescription,
        content: article.content,
      })
    ) || "A news report from Dalimss News.";
  const date = formatIsoDateIST(article.createdAt);
  return `- [${title}](${SITE_URL}/articles/${slug}) (${date}): ${description}`;
}

/** Latest published articles. Every row in Article is a published story. */
export async function latestArticleLines(take: number): Promise<string[]> {
  const rows = await prisma.article.findMany({
    where: { slug: listingSlugNotIn() },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take,
    select: {
      slug: true,
      title: true,
      content: true,
      metaDescription: true,
      createdAt: true,
    },
  });

  const lines: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const line = articleLine(row);
    if (!line) continue;
    const slug = canonicalArticleSlug(row.slug);
    if (seen.has(slug)) continue;
    seen.add(slug);
    lines.push(line);
  }
  return lines;
}

const PRICE_GUIDE_CANDIDATES = 500;

/** Newest phone, car, scooter, bike and appliance price guides for /llms.txt. */
export async function priceGuideMarkdown(): Promise<string> {
  const [rows, candidates] = await Promise.all([
    prisma.article.findMany({
      where: {
        OR: [
          { title: { contains: "price", mode: "insensitive" } },
          { tags: { contains: "price", mode: "insensitive" } },
        ],
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: PRICE_GUIDE_CANDIDATES,
      select: {
        slug: true,
        title: true,
        tags: true,
        createdAt: true,
      },
    }),
    loadPriceHubCandidates(),
  ]);

  const summaries = priceHubSummaries(candidates);
  const hubLinks =
    summaries.length === 0
      ? []
      : [
          {
            label: "All price guides",
            href: `${SITE_URL}${PRICE_INDEX.path}`,
          },
          ...summaries.map((summary) => ({
            label: summary.hub.llmsLabel,
            href: `${SITE_URL}${summary.hub.path}`,
          })),
        ];

  return renderPriceGuideSection(selectPriceGuides(rows), hubLinks);
}

export function buildLlmsFull(lines: string[]): string {
  const articles = ["## Articles", "", ...lines].join("\n");
  return `${LLMS_FULL_INTRO}\n\n${LLMS_CITY_COVERAGE.trimEnd()}\n\n${articles}\n`;
}
