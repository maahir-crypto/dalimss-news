import { getCategoriesByDbValue } from "@/lib/categories";
import { scheduleWaitUntil } from "@/lib/waitUntil";
import { SITE_URL } from "@/lib/seo";

const HUBS = [
  "https://pubsubhubbub.appspot.com/",
  "https://pubsubhubbub.superfeedr.com/",
];
const SECTION_FEEDS: { [slug: string]: string } = {
  varanasi: "/varanasi/feed.xml",
  gurgaon: "/gurugram/feed.xml",
  education: "/education/feed.xml",
  technology: "/technology/feed.xml",
  world: "/world/feed.xml",
  lifestyle: "/lifestyle/feed.xml",
};

export function webSubFeedsForArticle(article: {
  category?: string | null;
  language?: string | null;
}): string[] {
  if (article.language === "hi") return [SITE_URL + "/hindi/feed.xml"];
  const feeds = new Set<string>([SITE_URL + "/feed.xml"]);
  for (const category of getCategoriesByDbValue(article.category)) {
    const path = SECTION_FEEDS[category.slug];
    if (path) feeds.add(SITE_URL + path);
  }
  return Array.from(feeds);
}

/** Notify feed hubs about a new production article. Never throws. */
export async function publishWebSub(article: {
  category?: string | null;
  language?: string | null;
}): Promise<void> {
  if (process.env.VERCEL_ENV !== "production" && process.env.WORKERS_ENV !== "production") return;
  try {
    const body = new URLSearchParams();
    body.set("hub.mode", "publish");
    for (const feed of webSubFeedsForArticle(article)) body.append("hub.url", feed);
    await Promise.all(HUBS.map(async (hub) => {
      try {
        const response = await fetch(hub, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
          signal: AbortSignal.timeout(4000),
        });
        if (!response.ok) console.warn("[websub] response", hub, response.status);
      } catch (err) {
        console.warn("[websub] notification failed", hub, err instanceof Error ? err.message : "request failed");
      }
    }));
  } catch (err) {
    console.warn("[websub] skipped", err instanceof Error ? err.message : "unknown error");
  }
}

export function notifyWebSub(article: {
  category?: string | null;
  language?: string | null;
}): void {
  try {
    scheduleWaitUntil(publishWebSub(article));
  } catch (err) {
    console.warn("[websub] scheduling failed", err instanceof Error ? err.message : "unknown error");
  }
}
