import {
  APP_GAMES_URL,
  APP_HOME_DEEP_LINK,
  APP_STORE_ID,
  appCityDeepLink,
  appCtaCity,
  appCtaVertical,
  appJobsDeepLink,
  appSectionDeepLink,
  type AppCtaStory,
} from "@/lib/appCta";

type PageProps = {
  article?: AppCtaStory | null;
  jobsCity?: "varanasi" | "gurgaon" | null;
};

function firstQuery(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return "";
}

/**
 * Confirmed app.dalimss.news route for the iOS Smart App Banner.
 * The native app does not open dalimss.news article URLs from app-argument.
 */
export function appleAppArgument(opts: {
  page: string;
  query?: Record<string, unknown>;
  pageProps?: PageProps | null;
}): string | null {
  const page = opts.page || "";
  const query = opts.query || {};
  const article = opts.pageProps?.article || null;

  if (page === "/jobs" || page === "/jobs/index") {
    return appJobsDeepLink(null);
  }
  if (page === "/jobs/[city]" || page.startsWith("/jobs/")) {
    const city = (
      opts.pageProps?.jobsCity ||
      firstQuery(query.city) ||
      page.replace(/^\/jobs\//, "")
    ).toLowerCase();
    if (city === "varanasi") return appJobsDeepLink("varanasi");
    if (city === "gurugram" || city === "gurgaon") return appJobsDeepLink("gurgaon");
    return appJobsDeepLink(null);
  }
  if (page === "/app") return APP_HOME_DEEP_LINK;
  if (page === "/varanasi-news" || page.startsWith("/varanasi-news/")) {
    return appCityDeepLink("varanasi");
  }
  if (
    page === "/gurugram-news" ||
    page.startsWith("/gurugram-news/") ||
    page === "/gurgaon-news"
  ) {
    return appCityDeepLink("gurgaon");
  }
  if (page === "/articles/[slug]" && article) {
    return appleAppArgumentForStory(article);
  }
  return null;
}

export function appleAppArgumentForStory(story: AppCtaStory): string {
  const vertical = appCtaVertical(story);
  const city = appCtaCity(story);
  if (vertical === "jobs") return appJobsDeepLink(city);
  if (vertical === "voices") return appSectionDeepLink("voices", story.slug);
  if (vertical === "games") return APP_GAMES_URL;
  if (vertical === "education") return appSectionDeepLink("education");
  if (vertical === "technology") return appSectionDeepLink("technology");
  if (vertical === "automotive") return appSectionDeepLink("automotive");
  if (city === "varanasi" || city === "gurgaon") return appCityDeepLink(city);
  return APP_HOME_DEEP_LINK;
}

/** Full apple-itunes-app content value. */
export function appleItunesAppContent(opts: {
  page: string;
  query?: Record<string, unknown>;
  pageProps?: PageProps | null;
}): string {
  const argument = appleAppArgument(opts);
  if (!argument) return `app-id=${APP_STORE_ID}`;
  return `app-id=${APP_STORE_ID}, app-argument=${argument}`;
}
