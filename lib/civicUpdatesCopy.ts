/**
 * Page copy and date formatting for the civic updates tracker.
 * This module stays free of the database client so the browser bundle
 * does not load it.
 */

import { SITE_URL, formatDateIST, toISOWithTZ } from "@/lib/seo";

export const CIVIC_UPDATES_PATH = "/varanasi-news/civic-updates";
export const CIVIC_UPDATES_CANONICAL = `${SITE_URL}${CIVIC_UPDATES_PATH}`;

/** Part before the pipe. 51 characters, used unchanged. */
export const CIVIC_UPDATES_TITLE_BEFORE_PIPE =
  "Varanasi Civic Updates: Traffic, Transfers, Schools";

/**
 * Full document title. Topic hubs set <title> directly. Do not pass this
 * through trimTitleAtWordBoundary: that helper stops at 60 characters and
 * would cut the brand off this title.
 */
export const CIVIC_UPDATES_TITLE = `${CIVIC_UPDATES_TITLE_BEFORE_PIPE} | Dalimss News`;

export const CIVIC_UPDATES_H1 =
  "Varanasi Civic Updates: Traffic Diversions, Transfers and School Notices";

export const CIVIC_UPDATES_DESCRIPTION =
  "Latest Varanasi civic notices in one place: traffic diversions, police transfers, school timings, power and water updates, each from an official order.";

export const CIVIC_UPDATES_INTRO =
  "This page collects Dalimss News reports on public notices in Varanasi: traffic diversions and road closures, police transfers and postings, school timings and closures, power and water supply notices, voter services and municipal orders. Each entry links to a full story written from the official order or notice, with its publish date in IST. The list updates automatically as the Varanasi desk publishes new civic reports.";

export const CIVIC_UPDATES_TRACKER_LABEL = "Varanasi civic updates tracker";
export const CIVIC_UPDATES_MORE_LABEL = "More Varanasi news";

/**
 * Anchor on a civic Varanasi article, beside the city hub link.
 * No Hindi constant exists, so Hindi stories use this English label.
 */
export const CIVIC_UPDATES_ARTICLE_LABEL =
  "Varanasi civic updates: traffic, power, water, schools";

/**
 * Group-specific anchors (13 Dec 2026). English Varanasi stories in the
 * traffic or schools group link to that section of the tracker, with an
 * anchor that names what readers search for ("route diversion in varanasi
 * today", "today exam in varanasi"). Other groups and Hindi stories keep
 * CIVIC_UPDATES_ARTICLE_LABEL and the plain tracker path.
 */
export const CIVIC_UPDATES_GROUP_ARTICLE_LINKS: Readonly<
  Record<string, { fragment: string; label: string }>
> = {
  traffic: {
    fragment: "civic-traffic",
    label: "Varanasi traffic diversions today: all current advisories",
  },
  schools: {
    fragment: "civic-schools",
    label: "Varanasi school and exam notices: all current updates",
  },
};

export const CIVIC_UPDATES_LLMS_LINE =
  "Varanasi civic updates: traffic diversions, police transfers, school notices, power and water updates, collected from official orders.";

export const CIVIC_UPDATES_LLMS_BULLET = `- Varanasi civic updates: ${CIVIC_UPDATES_CANONICAL}. ${CIVIC_UPDATES_LLMS_LINE}`;

/** Open data snapshot of the tracker (CC BY 4.0), refreshed from the live page. */
export const CIVIC_UPDATES_DATASET_URL =
  "https://www.kaggle.com/datasets/dalimssnews/varanasi-civic-updates-dalimss-news";

export const CIVIC_UPDATES_DATASET_LLMS_BULLET = `- Varanasi civic updates dataset (CC BY 4.0): ${CIVIC_UPDATES_DATASET_URL}. A dated CSV snapshot of the tracker: group, headline, IST publish time, article URL and summary.`;

export const CIVIC_UPDATES_METHOD_HEADING = "How we compile this page";

export const CIVIC_UPDATES_METHOD_TEXT =
  "Each entry is a Dalimss News report written from an official order, notice or release, such as a police traffic plan, a district or municipal order, a railway notice or a university circular. The page lists matching Varanasi stories from the last 30 days, up to 15 in each group, newest first, and updates automatically when the Varanasi desk publishes. When two reports cover the same event, we merge them into one story and list only that story. Always check the linked story and the official source before acting on a notice.";

export const CIVIC_UPDATES_CITE_HEADING = "Cite or reuse this tracker";

export const CIVIC_UPDATES_CITE_TEXT =
  "The list on this page (headlines, IST publish times, links and summaries) is available under the Creative Commons Attribution 4.0 licence (CC BY 4.0). Please credit Dalimss News and link to this page.";

export const CIVIC_UPDATES_CITATION = `Suggested citation: Dalimss News, Varanasi civic updates, ${CIVIC_UPDATES_CANONICAL}`;

export const CIVIC_UPDATES_DATASET_LABEL = "Download the dataset snapshot (CSV)";

/** Hub anchor on every English Varanasi story (8 Dec 2026: all Varanasi stories, not only civic advisories), replacing "More Varanasi news". */
export const CIVIC_ARTICLE_HUB_LABEL = "Varanasi news today";

/** Hub anchor on every English Gurugram story (10 Dec 2026, same treatment as Varanasi), replacing "More Gurugram news". */
export const GURUGRAM_ARTICLE_HUB_LABEL = "Gurugram news today";

export const GURUGRAM_CIVIC_UPDATES_PATH = "/gurugram-news/civic-updates";
export const GURUGRAM_CIVIC_UPDATES_CANONICAL = `${SITE_URL}${GURUGRAM_CIVIC_UPDATES_PATH}`;

/** 59 characters. Stays under 60 before the site suffix. */
export const GURUGRAM_CIVIC_UPDATES_TITLE_BEFORE_PIPE =
  "Gurugram civic updates: traffic, MCG, GMDA, power and water";

/**
 * Full document title. Set on <title> directly. Do not pass this through
 * trimTitleAtWordBoundary: that helper stops at 60 characters and would
 * cut the brand off this title.
 */
export const GURUGRAM_CIVIC_UPDATES_TITLE = `${GURUGRAM_CIVIC_UPDATES_TITLE_BEFORE_PIPE} | Dalimss News`;

export const GURUGRAM_CIVIC_UPDATES_H1 = "Gurugram civic updates";

export const GURUGRAM_CIVIC_UPDATES_DESCRIPTION =
  "Dated Gurugram traffic, MCG and GMDA orders, power, water, air quality and property notices from official sources, newest first.";

export const GURUGRAM_CIVIC_UPDATES_INTRO =
  "This page collects Dalimss News reports on public notices in Gurugram: traffic and challans from Gurugram Traffic Police, orders from the Municipal Corporation of Gurugram (MCG) and the Gurugram Metropolitan Development Authority (GMDA), power and water notices from DHBVN, air quality, and property, RERA and land record notices from HRERA. Each row links to our story with its source. The publish date is in IST. The list shows the newest reports first and updates as the Gurugram desk publishes.";

export const GURUGRAM_CIVIC_UPDATES_TRACKER_LABEL =
  "Gurugram civic updates tracker";
export const GURUGRAM_CIVIC_UPDATES_MORE_LABEL = "More Gurugram news";

export const GURUGRAM_CIVIC_UPDATES_CITE_HEADING = "How to cite this data";

export const GURUGRAM_CIVIC_UPDATES_CITE_TEXT =
  "You are welcome to quote or link this list of dated Gurugram civic reports. The list (headlines, IST publish times, links and summaries) is available under the Creative Commons Attribution 4.0 licence (CC BY 4.0). Please credit Dalimss News and link to this page.";

/** Open data snapshot of the Gurugram tracker (CC BY 4.0), first published 12 Dec 2026, refreshed from the live page. */
export const GURUGRAM_CIVIC_UPDATES_DATASET_URL =
  "https://www.kaggle.com/datasets/dalimssnews/gurugram-civic-updates-dalimss-news";

export const GURUGRAM_CIVIC_UPDATES_DATASET_LLMS_BULLET = `- Gurugram civic updates dataset (CC BY 4.0): ${GURUGRAM_CIVIC_UPDATES_DATASET_URL}. A dated CSV snapshot of the tracker: group, headline, IST publish time, article URL and summary.`;

export const GURUGRAM_CIVIC_UPDATES_CITATION = `Suggested citation: Dalimss News, Gurugram civic updates, ${GURUGRAM_CIVIC_UPDATES_CANONICAL}`;

/** Plain anchor on a Gurugram story that falls in a civic group. */
export const GURUGRAM_CIVIC_UPDATES_ARTICLE_LABEL =
  "Gurugram civic updates: traffic, MCG, GMDA, power and water";

export const GURUGRAM_CIVIC_UPDATES_LLMS_LINE =
  `Gurugram civic updates: ${GURUGRAM_CIVIC_UPDATES_CANONICAL}. Traffic and challans, MCG and GMDA orders, power and water, air quality and property notices, collected from official orders.`;

/**
 * English civic stories use a "news today" hub label.
 * Every English Varanasi story uses it (civic tracker link or not).
 * Every English Gurugram story uses it too (10 Dec 2026). gurugramCivic is
 * kept for callers but no longer changes the label.
 * Hindi stories keep their hub label.
 */
export function civicArticleHubLink(
  hubLink: { href: string; label: string } | null,
  civicLink: { href: string; label: string } | null | undefined,
  language?: string | null,
  gurugramCivic?: boolean
): { href: string; label: string } | null {
  if (!hubLink) return hubLink;
  if (language === "hi") return hubLink;
  if (hubLink.href === "/varanasi-news") {
    return { href: hubLink.href, label: CIVIC_ARTICLE_HUB_LABEL };
  }
  if (hubLink.href === "/gurugram-news") {
    return { href: hubLink.href, label: GURUGRAM_ARTICLE_HUB_LABEL };
  }
  return hubLink;
}

export const CIVIC_UPDATES_WINDOW_DAYS = 30;
export const CIVIC_UPDATES_WINDOW_MS =
  CIVIC_UPDATES_WINDOW_DAYS * 24 * 60 * 60 * 1000;
export const CIVIC_UPDATES_GROUP_LIMIT = 15;
export const CIVIC_UPDATES_INDEX_MIN = 3;

/** Same robots directive the site layout uses when the list is indexable. */
export const CIVIC_UPDATES_ROBOTS_INDEX =
  "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
export const CIVIC_UPDATES_ROBOTS_THIN = "noindex, follow";

/** Same clock style as the Varanasi hub Last updated line. */
const CIVIC_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
};

export function civicWindowStart(now: Date): Date {
  return new Date(now.getTime() - CIVIC_UPDATES_WINDOW_MS);
}

export function formatCivicPublishedAt(value: string | Date): string {
  return formatDateIST(value, CIVIC_DATE_FORMAT);
}

export function civicUpdatesRobots(itemCount: number): string {
  return itemCount >= CIVIC_UPDATES_INDEX_MIN
    ? CIVIC_UPDATES_ROBOTS_INDEX
    : CIVIC_UPDATES_ROBOTS_THIN;
}

export function civicLastUpdatedLabel(newestPublishedAt: string | null): {
  iso: string | null;
  label: string;
} {
  if (!newestPublishedAt) {
    return { iso: null, label: "Updates automatically" };
  }
  return {
    iso: toISOWithTZ(newestPublishedAt),
    label: formatCivicPublishedAt(newestPublishedAt),
  };
}
