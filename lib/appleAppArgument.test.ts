import assert from "node:assert/strict";
import { appleAppArgument, appleItunesAppContent } from "./appleAppArgument";

assert.equal(
  appleAppArgument({ page: "/jobs" }),
  "https://app.dalimss.news/app?tab=jobs"
);
assert.equal(
  appleAppArgument({ page: "/jobs/[city]", query: { city: "varanasi" } }),
  "https://app.dalimss.news/app?tab=jobs&city=varanasi"
);
assert.equal(
  appleAppArgument({
    page: "/jobs/[city]",
    query: { city: "gurugram" },
    pageProps: { jobsCity: "gurgaon" },
  }),
  "https://app.dalimss.news/app?tab=jobs&city=gurgaon"
);
assert.equal(appleAppArgument({ page: "/app" }), "https://app.dalimss.news/app");
assert.equal(
  appleAppArgument({ page: "/varanasi-news" }),
  "https://app.dalimss.news/app?city=varanasi"
);
assert.equal(
  appleAppArgument({ page: "/gurugram-news" }),
  "https://app.dalimss.news/app?city=gurgaon"
);
assert.equal(
  appleAppArgument({
    page: "/articles/[slug]",
    pageProps: {
      article: {
        title: "BHU teaching posts: walk-in interview",
        slug: "bhu-teaching-posts-walk-in",
        category: "Varanasi",
        tags: "jobs, recruitment",
      },
    },
  }),
  "https://app.dalimss.news/app?tab=jobs&city=varanasi"
);
assert.equal(
  appleAppArgument({
    page: "/articles/[slug]",
    pageProps: {
      article: {
        title: "Gurugram hospital recruitment",
        slug: "gurugram-hospital-recruitment",
        category: "Gurugram",
        tags: "vacancy",
      },
    },
  }),
  "https://app.dalimss.news/app?tab=jobs&city=gurgaon"
);
assert.equal(
  appleAppArgument({
    page: "/articles/[slug]",
    pageProps: {
      article: {
        title: "Startup founder on building in India",
        slug: "startup-founder-building-india",
        category: "Opinion",
        tags: "startups, voices",
      },
    },
  }),
  "https://app.dalimss.news/app?section=voices&article=startup-founder-building-india"
);
assert.equal(
  appleAppArgument({
    page: "/articles/[slug]",
    pageProps: {
      article: {
        title: "Varanasi library timings extended",
        slug: "varanasi-library-timings",
        category: "Varanasi",
      },
    },
  }),
  "https://app.dalimss.news/app?city=varanasi"
);
assert.equal(
  appleAppArgument({
    page: "/articles/[slug]",
    pageProps: {
      article: {
        title: "CBSE date sheet released",
        slug: "cbse-date-sheet",
        category: "Education",
        tags: "cbse, board-exams",
      },
    },
  }),
  "https://app.dalimss.news/app?section=education"
);
assert.equal(
  appleAppArgument({
    page: "/articles/[slug]",
    pageProps: {
      article: {
        title: "New phone launch in India",
        slug: "new-phone-launch-india",
        category: "Technology",
      },
    },
  }),
  "https://app.dalimss.news/app?section=technology"
);
assert.equal(
  appleAppArgument({
    page: "/articles/[slug]",
    pageProps: {
      article: {
        title: "EV price alert for new hatchback",
        slug: "ev-price-alert-hatchback",
        category: "Automotive",
        tags: "ev-updates, price-alert",
      },
    },
  }),
  "https://app.dalimss.news/app?section=automotive"
);
assert.equal(appleAppArgument({ page: "/about" }), null);
assert.equal(
  appleItunesAppContent({ page: "/about" }),
  "app-id=6846127204"
);
assert.ok(
  appleItunesAppContent({ page: "/app" }).includes(
    "app-argument=https://app.dalimss.news/app"
  )
);
assert.equal(
  appleItunesAppContent({ page: "/app" }).includes("dalimss.news/articles/"),
  false
);

console.log("appleAppArgument.test.ts ok");
