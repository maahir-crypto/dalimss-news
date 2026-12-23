import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildLlmsFull } from "./llms";
import { buildLlmsTxt } from "./llmsDocument";
import { isAllowedSitemapLoc } from "./sitemapLocs";
import { trimTitleAtWordBoundary, metaDescription, SITE_URL } from "./seo";
import { TOPIC_HUBS } from "./topicHubs";
import {
  CIVIC_UPDATE_GROUPS,
  CIVIC_UPDATES_ARTICLE_LABEL,
  CIVIC_UPDATES_DESCRIPTION,
  CIVIC_UPDATES_H1,
  CIVIC_UPDATES_INDEX_MIN,
  CIVIC_UPDATES_INTRO,
  CIVIC_UPDATES_LLMS_LINE,
  CIVIC_UPDATES_MORE_LABEL,
  CIVIC_UPDATES_PATH,
  CIVIC_UPDATES_ROBOTS_INDEX,
  CIVIC_UPDATES_ROBOTS_THIN,
  CIVIC_UPDATES_TITLE,
  CIVIC_UPDATES_TITLE_BEFORE_PIPE,
  CIVIC_UPDATES_TRACKER_LABEL,
  GURUGRAM_CIVIC_GROUPS,
  GURUGRAM_CIVIC_UPDATES_ARTICLE_LABEL,
  GURUGRAM_CIVIC_UPDATES_CANONICAL,
  GURUGRAM_CIVIC_UPDATES_DESCRIPTION,
  GURUGRAM_CIVIC_UPDATES_H1,
  GURUGRAM_CIVIC_UPDATES_INTRO,
  GURUGRAM_CIVIC_UPDATES_LLMS_LINE,
  GURUGRAM_CIVIC_UPDATES_MORE_LABEL,
  GURUGRAM_CIVIC_UPDATES_PATH,
  GURUGRAM_CIVIC_UPDATES_TITLE,
  GURUGRAM_CIVIC_UPDATES_TITLE_BEFORE_PIPE,
  GURUGRAM_CIVIC_UPDATES_TRACKER_LABEL,
  articleCityAnchors,
  civicGroupForStory,
  civicLastUpdatedLabel,
  civicUpdatesArticleLink,
  civicUpdatesPathForArticle,
  civicUpdatesRobots,
  formatCivicPublishedAt,
  groupCivicStories,
  groupGurugramCivicStories,
  gurugramCivicGroupForStory,
  gurugramCivicUpdatesArticleLink,
  gurugramCivicUpdatesPathForArticle,
  articleMatchesVaranasiHub,
  type CivicStorySource,
} from "./civicUpdates";

const NOW = new Date("2026-11-28T12:00:00.000Z");

function at(daysAgo: number, extraMs = 0): string {
  return new Date(
    NOW.getTime() - daysAgo * 24 * 60 * 60 * 1000 - extraMs
  ).toISOString();
}

function story(
  partial: Partial<CivicStorySource> & Pick<CivicStorySource, "id" | "slug" | "title">
): CivicStorySource {
  return {
    content: "Reported from Varanasi.",
    createdAt: at(1),
    metaDescription: null,
    ...partial,
  };
}

function labelsOf(stories: CivicStorySource[]) {
  return groupCivicStories(stories, NOW).groups.map((group) => group.label);
}

{
  assert.equal(CIVIC_UPDATES_TITLE_BEFORE_PIPE.length, 51);
  assert.equal(
    CIVIC_UPDATES_TITLE,
    `${CIVIC_UPDATES_TITLE_BEFORE_PIPE} | Dalimss News`
  );
  const trimmed = trimTitleAtWordBoundary(CIVIC_UPDATES_TITLE);
  assert.ok(trimmed.length <= 60);
  assert.notEqual(trimmed, CIVIC_UPDATES_TITLE);
  assert.equal(CIVIC_UPDATES_H1.includes("\u2014"), false);
  assert.equal(CIVIC_UPDATES_H1.includes("\u2013"), false);
  assert.equal(CIVIC_UPDATES_DESCRIPTION.includes("\u2014"), false);
  assert.equal(CIVIC_UPDATES_DESCRIPTION.includes("\u2013"), false);
  assert.equal(CIVIC_UPDATES_INTRO.includes("\u2014"), false);
  assert.equal(CIVIC_UPDATES_INTRO.includes("\u2013"), false);
  assert.equal(CIVIC_UPDATES_LLMS_LINE.includes("\u2014"), false);
  assert.equal(CIVIC_UPDATES_LLMS_LINE.includes("\u2013"), false);
  assert.ok(CIVIC_UPDATES_DESCRIPTION.length <= 155);
  assert.equal(metaDescription(CIVIC_UPDATES_DESCRIPTION), CIVIC_UPDATES_DESCRIPTION);
}

{
  assert.equal(
    TOPIC_HUBS.varanasi.introLink?.label,
    CIVIC_UPDATES_TRACKER_LABEL
  );
  assert.equal(TOPIC_HUBS.varanasi.introLink?.href, CIVIC_UPDATES_PATH);
  assert.equal(CIVIC_UPDATES_MORE_LABEL, "More Varanasi news");
  assert.equal(isAllowedSitemapLoc(`${SITE_URL}${CIVIC_UPDATES_PATH}`), true);
  const newsSitemap = readFileSync(
    new URL("../pages/news-sitemap.xml.ts", import.meta.url),
    "utf8"
  );
  assert.equal(newsSitemap.includes("civic-updates"), false);
  assert.equal(newsSitemap.includes(CIVIC_UPDATES_PATH), false);
}

{
  const llms = buildLlmsTxt([], "");
  const full = buildLlmsFull([]);
  for (const body of [llms, full]) {
    assert.ok(body.includes(CIVIC_UPDATES_LLMS_LINE), body.slice(0, 400));
    const hub = body.indexOf(`${SITE_URL}/varanasi-news.`);
    const civic = body.indexOf(`${SITE_URL}${CIVIC_UPDATES_PATH}`);
    const gurugram = body.indexOf(`${SITE_URL}/gurugram-news`);
    assert.ok(hub !== -1 && hub < civic && civic < gurugram);
  }
}

{
  assert.equal(civicUpdatesRobots(0), CIVIC_UPDATES_ROBOTS_THIN);
  assert.equal(civicUpdatesRobots(CIVIC_UPDATES_INDEX_MIN - 1), CIVIC_UPDATES_ROBOTS_THIN);
  assert.equal(civicUpdatesRobots(CIVIC_UPDATES_INDEX_MIN), CIVIC_UPDATES_ROBOTS_INDEX);
  assert.equal(CIVIC_UPDATES_ROBOTS_INDEX.startsWith("index, follow"), true);
  assert.equal(CIVIC_UPDATES_ROBOTS_THIN, "noindex, follow");
}

{
  const formatted = formatCivicPublishedAt("2026-01-15T18:30:00.000Z");
  assert.equal(formatted, "16 January 2026, 12:00 am");
  const updated = civicLastUpdatedLabel("2026-01-15T18:30:00.000Z");
  assert.equal(updated.label, formatted);
  assert.equal(updated.iso?.endsWith("+05:30"), true);
  assert.equal(civicLastUpdatedLabel(null).label, "Updates automatically");
  assert.equal(civicLastUpdatedLabel(null).iso, null);
}

{
  assert.equal(
    civicGroupForStory({ title: "Varanasi business summit", slug: "varanasi-business-summit" })
      ?.id,
    undefined
  );
  assert.equal(
    civicGroupForStory({ title: "An example notice", slug: "example-notice" })?.id,
    undefined
  );
  assert.equal(
    civicGroupForStory({ title: "A desire for change", slug: "desire-for-change" })?.id,
    undefined
  );
  assert.equal(
    civicGroupForStory({ title: "City buses diverted", slug: "city-buses" })?.id,
    "traffic"
  );
  assert.equal(
    civicGroupForStory({ title: "School timings changed", slug: "school-timings" })?.id,
    "schools"
  );
  assert.equal(
    civicGroupForStory({ title: "Inspector transferred to the city", slug: "inspector-moved" })
      ?.id,
    "police"
  );
  assert.equal(
    civicGroupForStory({ title: "Road closed near the bridge", slug: "road-closed-bridge" })?.id,
    "traffic"
  );
  assert.equal(
    civicGroupForStory({ title: "Road closure near the school", slug: "road-closure-school" })
      ?.id,
    "schools"
  );
  assert.equal(
    civicGroupForStory({ title: "SIR voter list published", slug: "sir-voter-list" })?.id,
    "voters"
  );
  assert.equal(
    civicGroupForStory({ title: "Traffic plan for SIR booths", slug: "traffic-sir" })?.id,
    "traffic"
  );
  assert.equal(
    civicGroupForStory({ title: "वाराणसी में डायवर्जन और तबादला", slug: "hi-note" })?.id,
    "traffic"
  );
  assert.equal(
    civicGroupForStory({ title: "स्कूल की छुट्टी", slug: "school-holiday" })?.id,
    "schools"
  );
  assert.equal(
    civicGroupForStory({ title: "बिजली और पानी आपूर्ति", slug: "bijli" })?.id,
    "utilities"
  );
  assert.equal(
    civicGroupForStory({
      title: "Cantt order",
      slug: "cantt-order",
      tags: "nagar nigam, VDA",
    })?.id,
    "utilities"
  );
}

{
  const advisoryGroups: Array<[string, string | undefined]> = [
    ["varanasi-aqi-forecast-poor-dec3-imd-dec1-2026", "weather"],
    ["varanasi-winter-outlook-fewer-cold-wave-days-dec1-2026", "weather"],
    ["varanasi-census-house-visits-begin-dec1-2026", "utilities"],
    ["varanasi-lucknow-train-utretia-terminal-dec1-2026", "travel"],
    ["varanasi-rail-ticket-checks-2876-cases-nov29-2026", "travel"],
    // shifting and deadline are not keywords, so this slug stays unmatched.
    ["varanasi-kabir-chaura-shifting-dec15-deadline-nov30-2026", undefined],
  ];
  for (const [slug, groupId] of advisoryGroups) {
    assert.equal(civicGroupForStory({ slug })?.id, groupId, slug);
  }
  assert.equal(civicGroupForStory({ title: "जनगणना घर घर" })?.id, "utilities");
  assert.equal(civicGroupForStory({ title: "कोहरा और शीतलहर" })?.id, "weather");
  assert.equal(civicGroupForStory({ title: "मौसम में प्रदूषण" })?.id, "weather");
  assert.equal(civicGroupForStory({ title: "Air quality alert" })?.id, "weather");
  assert.equal(civicGroupForStory({ title: "ट्रेन और रेलवे" })?.id, "travel");
  assert.equal(civicGroupForStory({ title: "Morning trains" })?.id, "travel");
  assert.equal(civicGroupForStory({ title: "Light rains" })?.id, "weather");
  assert.equal(civicGroupForStory({ title: "It is raining" })?.id, "weather");
  for (const title of ["training", "restation", "business"]) {
    assert.equal(civicGroupForStory({ title })?.id, undefined, title);
  }
  assert.equal(
    civicGroupForStory({
      title: "Staff training at the restation business centre",
      slug: "staff-training-restation-business",
    })?.id,
    undefined
  );
  assert.equal(
    civicGroupForStory({
      slug: "varanasi-varuna-drains-mayor-18-month-sewage-target",
    })?.id,
    "utilities"
  );
  assert.equal(
    civicGroupForStory({ title: "Sewage overflow beside the lane" })?.id,
    "utilities"
  );
  assert.equal(civicGroupForStory({ title: "Open drains in the ward" })?.id, "utilities");
  assert.equal(
    civicGroupForStory({ title: "The tank drained overnight" })?.id,
    "utilities"
  );
  assert.equal(civicGroupForStory({ title: "Ward drainage plan" })?.id, undefined);
}

{
  const list = groupCivicStories(
    [
      story({
        id: 1,
        slug: "delhi-traffic",
        title: "Delhi traffic diversion",
        content: "This is about Delhi only.",
      }),
      story({
        id: 2,
        slug: "varanasi-business",
        title: "Varanasi business summit",
      }),
      story({
        id: 3,
        slug: "evening-report",
        title: "Varanasi evening report",
        content: "A bus was stuck for an hour.",
      }),
      story({
        id: 4,
        slug: "varanasi-traffic-diversion-cantt",
        title: "Traffic diversion near Cantt",
        content: "Drivers should follow the new route.",
      }),
      story({
        id: 5,
        slug: "varanasi-school-bus",
        title: "School bus timings changed",
        createdAt: at(2),
        metaDescription: "  Power   cut\n\nstays one line ",
      }),
      story({
        id: 6,
        slug: "varanasi-school-holiday",
        title: "वाराणसी में स्कूल की छुट्टी",
        createdAt: at(0.5),
        metaDescription: "Notice &amp; timing",
      }),
      story({
        id: 7,
        slug: "bridge-works",
        title: "Bridge works begin",
        content: "The work is in Varanasi.",
        createdAt: at(3),
        metaDescription: "Power cut in Sigra",
      }),
      story({
        id: 8,
        slug: "old-traffic",
        title: "Varanasi traffic diversion",
        createdAt: at(30, 1),
      }),
      story({
        id: 9,
        slug: "future-traffic",
        title: "Varanasi traffic diversion tomorrow",
        createdAt: new Date(NOW.getTime() + 1000).toISOString(),
      }),
      story({
        id: 10,
        slug: "edge-traffic",
        title: "Varanasi traffic diversion on the boundary",
        createdAt: at(30),
      }),
      story({
        id: 11,
        slug: "varanasi-transfer",
        title: "Inspector transferred",
        category: "Varanasi",
        content: "",
        createdAt: at(1),
        metaDescription: null,
      }),
    ],
    NOW
  );

  assert.deepEqual(labelsOf([
    story({ id: 5, slug: "varanasi-school-bus", title: "School bus timings changed" }),
    story({ id: 6, slug: "varanasi-school-holiday", title: "वाराणसी में स्कूल की छुट्टी", createdAt: at(0.5) }),
    story({ id: 7, slug: "bridge-works", title: "Bridge works begin", content: "The work is in Varanasi.", createdAt: at(3) }),
    story({ id: 10, slug: "edge-traffic", title: "Varanasi traffic diversion on the boundary", createdAt: at(30) }),
    story({ id: 11, slug: "varanasi-transfer", title: "Inspector transferred", category: "Varanasi", content: "", createdAt: at(1) }),
  ]), [
    "Traffic and diversions",
    "Police transfers and postings",
    "Schools and exams",
  ]);

  assert.equal(
    list.items.some((item) => item.slug === "delhi-traffic"),
    false
  );
  assert.equal(
    list.items.some((item) => item.slug === "varanasi-business"),
    false
  );
  assert.equal(
    list.items.some((item) => item.slug === "evening-report"),
    false
  );
  assert.equal(
    list.items.some((item) => item.slug === "varanasi-traffic-diversion-cantt"),
    false
  );
  assert.equal(
    list.items.some((item) => item.slug === "old-traffic" || item.slug === "future-traffic"),
    false
  );

  const traffic = list.groups.find((group) => group.id === "traffic");
  assert.ok(traffic);
  assert.deepEqual(
    traffic.items.map((item) => item.slug),
    ["varanasi-school-bus", "bridge-works", "edge-traffic"]
  );
  assert.equal(traffic.items[0].excerpt, "Power cut stays one line");
  const school = list.groups.find((group) => group.id === "schools");
  assert.equal(school?.items[0].excerpt, "Notice & timing");
  assert.equal(school?.items[0].title, "वाराणसी में स्कूल की छुट्टी");
  const police = list.groups.find((group) => group.id === "police");
  assert.equal(police?.items[0].excerpt, null);
  assert.equal(list.items[0].href, "/articles/varanasi-school-bus");
  assert.equal(list.newestPublishedAt, at(0.5));
  assert.equal(list.indexable, true);
  assert.deepEqual(
    CIVIC_UPDATE_GROUPS.map((group) => group.label),
    [
      "Traffic and diversions",
      "Police transfers and postings",
      "Schools and exams",
      "Power, water and civic works",
      "Weather and air quality",
      "Trains and travel",
      "Voters and elections",
    ]
  );
}

{
  const stories = Array.from({ length: 16 }, (_, index) =>
    story({
      id: index + 1,
      slug: `varanasi-traffic-${index + 1}`,
      title: `Varanasi traffic update ${index + 1}`,
      createdAt: new Date(NOW.getTime() - (16 - index) * 60 * 1000).toISOString(),
    })
  );
  const list = groupCivicStories(stories, NOW);
  assert.equal(list.groups.length, 1);
  assert.equal(list.items.length, 15);
  assert.equal(list.items[0].id, 16);
  assert.equal(list.items[14].id, 2);
  assert.equal(list.items.some((item) => item.id === 1), false);
}

{
  const sameTime = at(1);
  const list = groupCivicStories(
    [
      story({ id: 1, slug: "varanasi-jam-1", title: "Varanasi traffic jam one", createdAt: sameTime }),
      story({ id: 2, slug: "varanasi-jam-2", title: "Varanasi traffic jam two", createdAt: sameTime }),
    ],
    NOW
  );
  assert.deepEqual(list.items.map((item) => item.id), [2, 1]);
}

{
  const thin = groupCivicStories(
    [
      story({ id: 1, slug: "varanasi-voter", title: "Varanasi voter booth schedule" }),
      story({ id: 2, slug: "varanasi-power", title: "Varanasi power supply notice" }),
    ],
    NOW
  );
  assert.equal(thin.items.length, 2);
  assert.equal(thin.indexable, false);
  assert.deepEqual(
    thin.groups.map((group) => group.id),
    ["utilities", "voters"]
  );
}

{
  assert.equal(
    civicUpdatesPathForArticle({
      slug: "varanasi-school-chhutti",
      title: "वाराणसी में स्कूल की छुट्टी",
      language: "hi",
    } as { slug: string; title: string }),
    CIVIC_UPDATES_PATH
  );
  assert.equal(
    civicUpdatesPathForArticle({
      slug: "evening-report",
      title: "Varanasi evening report",
      content: "A bus was stuck.",
    }),
    null
  );
  assert.equal(
    civicUpdatesPathForArticle({
      slug: "varanasi-airport",
      title: "Varanasi airport expansion",
      content: "Gurugram traffic update",
    }),
    CIVIC_UPDATES_PATH
  );
}

{
  const assumed = groupCivicStories(
    [
      story({
        id: 1,
        slug: "cantt-diversion",
        title: "Cantt diversion from Monday",
        content: "",
      }),
    ],
    NOW,
    { assumeVaranasi: true }
  );
  assert.equal(assumed.items.length, 1);
  assert.equal(
    groupCivicStories(
      [
        story({
          id: 1,
          slug: "cantt-diversion",
          title: "Cantt diversion from Monday",
          content: "",
        }),
      ],
      NOW
    ).items.length,
    0
  );
}

{
  const link = {
    href: CIVIC_UPDATES_PATH,
    label: CIVIC_UPDATES_ARTICLE_LABEL,
  };
  assert.equal(
    CIVIC_UPDATES_ARTICLE_LABEL,
    "Varanasi civic updates: traffic, power, water, schools"
  );
  assert.equal(CIVIC_UPDATES_ARTICLE_LABEL.includes("\u2014"), false);
  assert.equal(CIVIC_UPDATES_ARTICLE_LABEL.includes("\u2013"), false);

  assert.deepEqual(
    civicUpdatesArticleLink({
      slug: "varanasi-22-ward-sewer-workers-road-repair-nov28-2026",
      title: "Varanasi sewer review: more workers, road repair orders",
      category: "India, Uttar Pradesh, Varanasi, Civic",
      tags: "Varanasi, Nagar Nigam, sewer works, road repairs",
    }),
    link
  );
  assert.deepEqual(
    civicUpdatesArticleLink({
      slug: "varanasi-22-wards-work-power-cuts-review-nov28-2026",
      title: "Varanasi water supply review: faster work in 22 wards",
      category: "Varanasi",
      tags: "water supply, electricity supply",
    }),
    link
  );
  assert.deepEqual(
    civicUpdatesArticleLink({
      slug: "varanasi-sanitation-gap-review-rishi-mandvi-nov28-2026",
      title: "Varanasi civic review seeks Rishi Mandvi waste facility",
      category: "Varanasi",
      tags: "Nagar Nigam, sewer works",
    }),
    link
  );
  assert.deepEqual(
    civicUpdatesArticleLink({
      slug: "varanasi-school-chhutti",
      title: "वाराणसी में स्कूल की छुट्टी",
    }),
    link
  );

  assert.equal(
    civicUpdatesArticleLink({
      slug: "varanasi-ghat-aarti-evening",
      title: "Evening aarti on the ghats",
      category: "Varanasi",
      content: "A cultural report from Banaras and Kashi.",
      tags: "Varanasi, ghats, aarti",
    }),
    null
  );
  assert.equal(
    civicUpdatesArticleLink({
      slug: "delhi-power-supply-cut",
      title: "Power supply cut across Delhi",
      category: "India",
      content: "A utilities notice for the capital.",
      tags: "Delhi, electricity supply",
    }),
    null
  );
}

{
  const title = TOPIC_HUBS.gurugram.seoTitle || "";
  assert.equal(title, "Gurugram (Gurgaon) News Today: Latest Updates | Dalimss News");
  assert.equal(title.length, 60);
  assert.ok(title.length <= 60);
  assert.equal(title.includes("Gurugram (Gurgaon) News"), true);
  assert.equal(title.includes("Gurgaon"), true);
  assert.equal(title.includes("\u2014"), false);
  assert.equal(title.includes("\u2013"), false);
  assert.equal(TOPIC_HUBS.gurugram.h1, "Gurugram (Gurgaon) News Today");
  assert.equal(TOPIC_HUBS.gurugram.titleHi, "गुरुग्राम समाचार");
  assert.equal(
    TOPIC_HUBS.varanasi.seoTitle,
    `${TOPIC_HUBS.varanasi.h1} | Dalimss News`
  );
  const hubPage = readFileSync(
    new URL("../components/TopicHubPage.tsx", import.meta.url),
    "utf8"
  );
  assert.ok(hubPage.includes("hub.seoTitle ||"));
  assert.ok(hubPage.includes('property="og:title" content={pageTitle}'));
  assert.ok(hubPage.includes('name="twitter:title" content={pageTitle}'));
  assert.ok(hubPage.includes("{heading}"));
}

{
  const src = readFileSync(
    new URL("../pages/articles/[slug].tsx", import.meta.url),
    "utf8"
  );
  assert.ok(src.includes("const cityAnchors = articleCityAnchors(article)"));
  assert.ok(src.includes("cityHubLink: cityAnchors.hub"));
  assert.ok(src.includes("civicUpdatesLink: cityAnchors.civic"));
  const paragraphStart = src.indexOf("moreCityNews || civicUpdatesLink");
  const paragraphEnd = src.indexOf("</p>", paragraphStart);
  const paragraph = src.slice(paragraphStart, paragraphEnd);
  assert.ok(paragraphStart > src.lastIndexOf("</ReactMarkdown>"));
  assert.ok(paragraph.includes("href={moreCityNews.href}"));
  assert.ok(paragraph.includes("href={civicUpdatesLink.href}"));
  assert.ok(paragraph.includes("{civicUpdatesLink.label}"));
  assert.equal(paragraph.includes("<AdSlot"), false);
  assert.equal(paragraph.includes("PartnerSponsored"), false);
  assert.equal(paragraph.includes("\u2014"), false);
  assert.equal(paragraph.includes("\u2013"), false);
  const below = src.indexOf('name="below-article"');
  assert.ok(paragraphEnd > 0 && paragraphEnd < below);
}

console.log("civicUpdates.test.ts ok");

// PR113: civic advisories use "Varanasi news today" for the hub link.
import { civicArticleHubLink, CIVIC_UPDATES_DATASET_LLMS_BULLET } from "./civicUpdatesCopy";
{
  const hub = { href: "/varanasi-news", label: "More Varanasi news" };
  const civic = { href: "/varanasi-news/civic-updates", label: "x" };
  assert.deepEqual(civicArticleHubLink(hub, civic, "en"), {
    href: "/varanasi-news",
    label: "Varanasi news today",
  });
  // 8 Dec 2026: non-civic English Varanasi stories also use "Varanasi news today".
  assert.deepEqual(civicArticleHubLink(hub, null, "en"), {
    href: "/varanasi-news",
    label: "Varanasi news today",
  });
  assert.deepEqual(civicArticleHubLink(hub, null, null), {
    href: "/varanasi-news",
    label: "Varanasi news today",
  });
  const hiHub = { href: "/varanasi-news", label: "और वाराणसी समाचार" };
  assert.deepEqual(civicArticleHubLink(hiHub, civic, "hi"), hiHub);
  const gHub = { href: "/gurugram-news", label: "More Gurugram news" };
  assert.deepEqual(civicArticleHubLink(gHub, civic, "en"), {
    href: "/gurugram-news",
    label: "Gurugram news today",
  });
  assert.deepEqual(civicArticleHubLink(gHub, null, "en", true), {
    href: "/gurugram-news",
    label: "Gurugram news today",
  });
  assert.deepEqual(civicArticleHubLink(gHub, null, "hi", true), gHub);
  assert.equal(civicArticleHubLink(null, civic, "en"), null);
  assert.equal("Gurugram news today".includes("\u2014"), false);
  assert.equal("Gurugram news today".includes("\u2013"), false);
  assert.ok(!/[\u2013\u2014]/.test(CIVIC_UPDATES_DATASET_LLMS_BULLET));
}

{
  const grouped: Array<[string, string | undefined]> = [
    ["gurugram-gmda-drain-plan", "agencies"],
    ["mcg-waste-pickup", "agencies"],
    ["municipal-corporation-notice", "agencies"],
    ["grap-stage-curbs", "agencies"],
    ["ngt-hearing", "agencies"],
    ["gurugram-aqi-poor", "weather"],
    ["air-quality-alert", "weather"],
    ["cold-air-over-the-city", "weather"],
    ["power-cut-in-sectors", "utilities"],
    ["electricity-supply-roster", "utilities"],
    ["dhbvn-outage-notice", "utilities"],
    ["hvpnl-line-shutdown", "utilities"],
    ["water-supply-timing", "utilities"],
    ["traffic-diversion-nh48", "traffic"],
    ["parking-challans-issued", "traffic"],
    ["gmcbl-buses-added", "traffic"],
    ["sector-48-depot-shift", "traffic"],
    ["road-repair-list", "traffic"],
    ["sealing-drive-on-markets", "agencies"],
    ["shops-sealed-in-sector", "agencies"],
    ["duty-magistrates-for-sunday", "agencies"],
    ["weather-forecast-for-the-week", "weather"],
    ["gurugram-seniors-varanasi-pilgrimage-registration-december2", undefined],
    ["grapes-on-sale", undefined],
    ["grape", undefined],
    ["business-summit", undefined],
    ["airport-expansion", undefined],
    ["rera-notice", "property"],
    ["hrera-order", "property"],
    ["dtcp-approval", "property"],
    ["lal-dora-plot", "property"],
    ["land-registry", "property"],
    ["tehsil-office", "property"],
    ["occupation-certificate-issued", "property"],
    ["reran-the-numbers", undefined],
  ];
  for (const [slug, groupId] of grouped) {
    assert.equal(gurugramCivicGroupForStory({ slug })?.id, groupId, slug);
  }
  assert.equal(
    gurugramCivicGroupForStory({
      slug: "city-note",
      title: "Municipal Corporation of Gurugram orders sealing",
    })?.id,
    "agencies"
  );
  assert.equal(
    gurugramCivicGroupForStory({
      slug: "gurugram-seniors-varanasi-pilgrimage-registration-december2",
      title: "Gurugram seniors can register for Haryana Varanasi pilgrimage",
      tags: "Varanasi pilgrimage, SARAL",
      category: "India, Gurugram, Travel",
    }),
    null
  );
}

{
  const pilgrimage = {
    slug: "gurugram-seniors-varanasi-pilgrimage-registration-december2",
    title: "Gurugram seniors can register for Haryana Varanasi pilgrimage",
    category: "India, Gurugram, Travel",
    tags: "Gurugram, Gurgaon, Haryana, Senior citizens, Varanasi pilgrimage, SARAL, Tirth Yatra Yojana",
    content:
      "The special train is scheduled to be flagged off on December 15. The trip is to Varanasi.",
    focusKeyword: "Varanasi pilgrimage",
    language: "en",
  };
  assert.equal(articleMatchesVaranasiHub(pilgrimage), false);
  assert.deepEqual(articleCityAnchors(pilgrimage), {
    hub: { href: "/gurugram-news", label: "Gurugram news today" },
    civic: null,
  });
  assert.equal(
    civicUpdatesArticleLink({
      ...pilgrimage,
      title: "Gurugram seniors take a special train to Varanasi",
      category: "India, Gurugram, Varanasi",
    }),
    null
  );
  assert.deepEqual(
    articleCityAnchors({
      ...pilgrimage,
      title: "Gurugram seniors take a special train to Varanasi",
      category: "India, Gurugram, Varanasi",
    }),
    {
      hub: { href: "/gurugram-news", label: "Gurugram news today" },
      civic: null,
    }
  );
  assert.deepEqual(
    articleCityAnchors({
      slug: "gurgaon-gmda-water-notice",
      title: "GMDA water supply notice",
      category: "Varanasi",
      language: "en",
    }),
    {
      hub: { href: "/gurugram-news", label: "Gurugram news today" },
      civic: {
        href: GURUGRAM_CIVIC_UPDATES_PATH,
        label: GURUGRAM_CIVIC_UPDATES_ARTICLE_LABEL,
      },
    }
  );
  assert.deepEqual(
    articleCityAnchors({
      slug: "gurugram-gmda-water-notice",
      title: "GMDA water supply notice",
      category: "Gurugram",
      language: "hi",
    }).hub,
    { href: "/gurugram-news", label: "और गुरुग्राम समाचार" }
  );
  const visit = articleCityAnchors({
    slug: "varanasi-delegation-gmda-traffic-review",
    title: "Delegation reviews GMDA traffic measures",
    category: "Gurugram",
    language: "en",
  });
  assert.deepEqual(visit, {
    hub: { href: "/varanasi-news", label: "Varanasi news today" },
    civic: null,
  });
  const visitCivic = articleCityAnchors({
    slug: "varanasi-delegation-gmda-traffic-review",
    title: "Varanasi traffic review visits GMDA",
    category: "Gurugram",
    language: "en",
  });
  assert.equal(visitCivic.hub?.href, "/varanasi-news");
  assert.equal(visitCivic.hub?.label, "Varanasi news today");
  assert.equal(visitCivic.civic?.href, `${CIVIC_UPDATES_PATH}#civic-traffic`);
  assert.equal(
    visitCivic.civic?.label,
    "Varanasi traffic diversions today: all current advisories"
  );
  assert.equal(
    groupCivicStories(
      [
        story({
          id: 90,
          slug: "gurugram-seniors-varanasi-pilgrimage-registration-december2",
          title: "Gurugram seniors take a special train to Varanasi",
        }),
      ],
      NOW,
      { assumeVaranasi: true }
    ).items.length,
    0
  );
  assert.deepEqual(
    articleCityAnchors({
      slug: "seniors-pilgrimage-registration",
      title: "Seniors register for a Varanasi pilgrimage",
      category: "India, Gurugram, Varanasi",
      language: "en",
    }).hub,
    { href: "/varanasi-news", label: "Varanasi news today" }
  );
}

{
  assert.equal(GURUGRAM_CIVIC_UPDATES_H1, "Gurugram civic updates");
  assert.equal(
    GURUGRAM_CIVIC_UPDATES_TITLE_BEFORE_PIPE,
    "Gurugram civic updates: traffic, MCG, GMDA, power and water"
  );
  assert.equal(GURUGRAM_CIVIC_UPDATES_TITLE_BEFORE_PIPE.length, 59);
  assert.ok(GURUGRAM_CIVIC_UPDATES_TITLE_BEFORE_PIPE.length < 60);
  assert.equal(
    GURUGRAM_CIVIC_UPDATES_TITLE,
    `${GURUGRAM_CIVIC_UPDATES_TITLE_BEFORE_PIPE} | Dalimss News`
  );
  assert.equal(
    GURUGRAM_CIVIC_UPDATES_CANONICAL,
    "https://dalimss.news/gurugram-news/civic-updates"
  );
  assert.equal(GURUGRAM_CIVIC_UPDATES_PATH, "/gurugram-news/civic-updates");
  assert.ok(GURUGRAM_CIVIC_UPDATES_DESCRIPTION.length <= 155);
  assert.equal(
    metaDescription(GURUGRAM_CIVIC_UPDATES_DESCRIPTION),
    GURUGRAM_CIVIC_UPDATES_DESCRIPTION
  );
  assert.ok(GURUGRAM_CIVIC_UPDATES_DESCRIPTION.includes("newest first"));
  assert.ok(GURUGRAM_CIVIC_UPDATES_DESCRIPTION.includes("official sources"));
  assert.ok(GURUGRAM_CIVIC_UPDATES_INTRO.includes("Gurugram Traffic Police"));
  assert.ok(GURUGRAM_CIVIC_UPDATES_INTRO.includes("MCG"));
  assert.ok(GURUGRAM_CIVIC_UPDATES_INTRO.includes("GMDA"));
  assert.ok(GURUGRAM_CIVIC_UPDATES_INTRO.includes("DHBVN"));
  assert.ok(GURUGRAM_CIVIC_UPDATES_INTRO.includes("HRERA"));
  assert.ok(
    GURUGRAM_CIVIC_UPDATES_INTRO.includes("Each row links to our story with its source")
  );
  assert.equal(
    GURUGRAM_CIVIC_UPDATES_LLMS_LINE,
    "Gurugram civic updates: https://dalimss.news/gurugram-news/civic-updates. Traffic and challans, MCG and GMDA orders, power and water, air quality and property notices, collected from official orders."
  );
  assert.equal(GURUGRAM_CIVIC_UPDATES_MORE_LABEL, "More Gurugram news");
  assert.equal(
    GURUGRAM_CIVIC_UPDATES_ARTICLE_LABEL,
    GURUGRAM_CIVIC_UPDATES_TITLE_BEFORE_PIPE
  );
  for (const value of [
    GURUGRAM_CIVIC_UPDATES_H1,
    GURUGRAM_CIVIC_UPDATES_TITLE,
    GURUGRAM_CIVIC_UPDATES_DESCRIPTION,
    GURUGRAM_CIVIC_UPDATES_INTRO,
    GURUGRAM_CIVIC_UPDATES_LLMS_LINE,
    GURUGRAM_CIVIC_UPDATES_ARTICLE_LABEL,
  ]) {
    assert.equal(value.includes("\u2014"), false);
    assert.equal(value.includes("\u2013"), false);
  }
  assert.equal(
    TOPIC_HUBS.gurugram.introLink?.label,
    GURUGRAM_CIVIC_UPDATES_TRACKER_LABEL
  );
  assert.equal(TOPIC_HUBS.gurugram.introLink?.href, GURUGRAM_CIVIC_UPDATES_PATH);
  assert.equal(TOPIC_HUBS.varanasi.introLink?.href, CIVIC_UPDATES_PATH);
  assert.equal(isAllowedSitemapLoc(`${SITE_URL}${GURUGRAM_CIVIC_UPDATES_PATH}`), true);
}

{
  assert.deepEqual(
    GURUGRAM_CIVIC_GROUPS.map((group) => group.id),
    ["traffic", "agencies", "utilities", "weather", "property"]
  );
  const property = GURUGRAM_CIVIC_GROUPS[GURUGRAM_CIVIC_GROUPS.length - 1];
  assert.equal(property.label, "Property, RERA and land records");
  assert.deepEqual(
    [...property.keywords],
    ["rera", "hrera", "dtcp", "lal dora", "registry", "tehsil", "occupation certificate"]
  );
  assert.equal(CIVIC_UPDATE_GROUPS.length, 7);
  assert.equal(gurugramCivicGroupForStory({ title: "grape" })?.id, undefined);
  assert.equal(gurugramCivicGroupForStory({ slug: "grape" })?.id, undefined);
  assert.equal(gurugramCivicGroupForStory({ title: "grap" })?.id, "agencies");
  assert.equal(
    gurugramCivicGroupForStory({ title: "Traffic and RERA notice" })?.id,
    "traffic"
  );
}

{
  const link = {
    href: GURUGRAM_CIVIC_UPDATES_PATH,
    label: GURUGRAM_CIVIC_UPDATES_ARTICLE_LABEL,
  };
  const sealing = {
    slug: "gurugram-mcg-sealing",
    title: "MCG sealing drive",
    category: "Gurugram",
  };
  assert.deepEqual(gurugramCivicUpdatesArticleLink(sealing), link);
  assert.equal(gurugramCivicUpdatesPathForArticle(sealing), GURUGRAM_CIVIC_UPDATES_PATH);
  assert.equal(
    gurugramCivicUpdatesArticleLink({
      slug: "gurugram-office-lease",
      title: "Gurugram office lease",
      category: "Gurugram",
    }),
    null
  );
  assert.equal(
    gurugramCivicUpdatesArticleLink({
      slug: "varanasi-traffic-plan",
      title: "Varanasi traffic plan",
      category: "Varanasi",
    }),
    null
  );
  assert.equal(civicUpdatesArticleLink(sealing), null);
  assert.deepEqual(
    articleCityAnchors({ ...sealing, language: "en" }),
    {
      hub: { href: "/gurugram-news", label: "Gurugram news today" },
      civic: link,
    }
  );
  assert.deepEqual(
    articleCityAnchors({
      slug: "varanasi-traffic-plan",
      title: "Varanasi traffic plan",
      category: "Varanasi",
      language: "en",
    }).civic,
    {
      href: `${CIVIC_UPDATES_PATH}#civic-traffic`,
      label: "Varanasi traffic diversions today: all current advisories",
    }
  );
  assert.equal(GURUGRAM_CIVIC_UPDATES_ARTICLE_LABEL.includes("\u2014"), false);
  assert.equal(GURUGRAM_CIVIC_UPDATES_ARTICLE_LABEL.includes("\u2013"), false);
}

{
  const listed = groupGurugramCivicStories(
    [
      story({
        id: 1,
        slug: "gurugram-traffic-plan",
        title: "Gurugram traffic plan",
        category: "Gurugram",
        createdAt: at(1),
        metaDescription: "  Road   note\n",
      }),
      story({
        id: 2,
        slug: "gurgaon-dtcp-approval",
        title: "DTCP approval",
        category: "India",
        createdAt: at(2),
      }),
      story({
        id: 3,
        slug: "haryana-power-cut",
        title: "Haryana power cut",
        category: "India",
      }),
      story({
        id: 4,
        slug: "gurugram-office-lease",
        title: "Gurugram office lease",
        category: "Gurugram",
      }),
      story({
        id: 5,
        slug: "varanasi-gmda-traffic",
        title: "GMDA traffic review",
        category: "Gurugram",
      }),
      story({
        id: 6,
        slug: "gurugram-old-traffic",
        title: "Gurugram traffic plan",
        category: "Gurugram",
        createdAt: at(30, 1),
      }),
      story({
        id: 7,
        slug: "gurugram-future-traffic",
        title: "Gurugram traffic plan",
        category: "Gurugram",
        createdAt: new Date(NOW.getTime() + 1000).toISOString(),
      }),
      story({
        id: 8,
        slug: "gurugram-boundary-traffic",
        title: "Gurugram traffic plan",
        category: "Gurugram",
        createdAt: at(30),
      }),
      story({
        id: 9,
        slug: "mcg-sealing-notice",
        title: "MCG sealing notice",
        category: "Gurugram",
        createdAt: at(3),
      }),
    ],
    NOW
  );
  assert.equal(listed.newestPublishedAt, at(1));
  assert.equal(listed.items[0].excerpt, "Road note");
  assert.equal(
    formatCivicPublishedAt(listed.items[0].publishedAt),
    formatCivicPublishedAt(at(1))
  );
  assert.deepEqual(
    listed.groups.map((group) => group.id),
    ["traffic", "agencies", "property"]
  );
  assert.equal(
    listed.items.some((item) => item.slug === "haryana-power-cut"),
    false
  );
  assert.equal(
    listed.items.some((item) => item.slug === "gurugram-office-lease"),
    false
  );
  assert.equal(
    listed.items.some((item) => item.slug === "varanasi-gmda-traffic"),
    false
  );
  assert.equal(
    listed.items.some((item) =>
      item.slug === "gurugram-old-traffic" || item.slug === "gurugram-future-traffic"
    ),
    false
  );
  assert.equal(
    listed.items.some((item) => item.slug === "gurugram-boundary-traffic"),
    true
  );
  assert.equal(listed.indexable, true);

  const thin = groupGurugramCivicStories(
    [
      story({
        id: 1,
        slug: "gurugram-traffic-one",
        title: "Gurugram traffic one",
        category: "Gurugram",
      }),
      story({
        id: 2,
        slug: "gurugram-rera-one",
        title: "Gurugram RERA notice",
        category: "Gurugram",
      }),
    ],
    NOW
  );
  assert.equal(thin.items.length, 2);
  assert.equal(thin.indexable, false);
  assert.equal(civicUpdatesRobots(thin.items.length), CIVIC_UPDATES_ROBOTS_THIN);
  const enough = groupGurugramCivicStories(
    [
      story({
        id: 1,
        slug: "gurugram-traffic-one",
        title: "Gurugram traffic one",
        category: "Gurugram",
      }),
      story({
        id: 2,
        slug: "gurugram-traffic-two",
        title: "Gurugram traffic two",
        category: "Gurugram",
      }),
      story({
        id: 3,
        slug: "gurugram-rera-one",
        title: "Gurugram RERA notice",
        category: "Gurugram",
      }),
    ],
    NOW
  );
  assert.equal(enough.indexable, true);
  assert.equal(civicUpdatesRobots(enough.items.length), CIVIC_UPDATES_ROBOTS_INDEX);
  assert.equal(civicUpdatesRobots(0), CIVIC_UPDATES_ROBOTS_THIN);

  const capped = groupGurugramCivicStories(
    Array.from({ length: 16 }, (_, index) =>
      story({
        id: index + 1,
        slug: `gurugram-traffic-${index + 1}`,
        title: `Gurugram traffic update ${index + 1}`,
        category: "Gurugram",
        createdAt: new Date(NOW.getTime() - (16 - index) * 60 * 1000).toISOString(),
      })
    ),
    NOW
  );
  assert.equal(capped.items.length, 15);
  assert.equal(capped.items[0].id, 16);
  assert.equal(capped.items.some((item) => item.id === 1), false);

  const firstGroup = groupGurugramCivicStories(
    [
      story({
        id: 1,
        slug: "gurugram-traffic-rera-notice",
        title: "Traffic and RERA notice",
        category: "Gurugram",
      }),
    ],
    NOW
  );
  assert.deepEqual(
    firstGroup.groups.map((group) => group.id),
    ["traffic"]
  );
  assert.equal(
    groupCivicStories(
      [
        story({
          id: 1,
          slug: "gurugram-rera-registry-notice",
          title: "Gurugram RERA registry notice",
          category: "Gurugram",
        }),
      ],
      NOW
    ).items.length,
    0
  );
}

{
  const dataSrc = readFileSync(
    new URL("./civicUpdatesData.ts", import.meta.url),
    "utf8"
  );
  assert.ok(dataSrc.includes("TOPIC_HUBS.gurugram.keywords"));
  assert.ok(dataSrc.includes("listingSlugNotIn()"));
  assert.ok(dataSrc.includes("groupGurugramCivicStories"));
  const page = readFileSync(
    new URL("../pages/gurugram-news/civic-updates.tsx", import.meta.url),
    "utf8"
  );
  assert.ok(page.includes("GURUGRAM_CIVIC_UPDATES_CANONICAL"));
  assert.ok(page.includes('name: "Gurugram News"'));
  assert.ok(page.includes('name: "Gurugram civic updates"'));
  assert.ok(page.includes('"@type": "CollectionPage"'));
  assert.ok(page.includes("itemListSchema"));
  assert.ok(page.includes("civicUpdatesRobots"));
  assert.ok(page.includes("formatCivicPublishedAt"));
  assert.ok(page.includes("listingHtmlCacheTag(GURUGRAM_CIVIC_UPDATES_PATH)"));
  assert.equal(page.includes("\u2014"), false);
  assert.equal(page.includes("\u2013"), false);
  const sitemap = readFileSync(
    new URL("../pages/sitemap.xml.ts", import.meta.url),
    "utf8"
  );
  const newsSitemap = readFileSync(
    new URL("../pages/news-sitemap.xml.ts", import.meta.url),
    "utf8"
  );
  assert.ok(sitemap.includes("GURUGRAM_CIVIC_UPDATES_PATH"));
  assert.ok(sitemap.includes("gurugramCivicUpdates.newestPublishedAt"));
  assert.equal(newsSitemap.includes("gurugram-news/civic-updates"), false);
  assert.equal(newsSitemap.includes("civic-updates"), false);
  const llms = buildLlmsTxt([], "");
  const newsLine =
    "Gurugram News: https://dalimss.news/gurugram-news. Latest verified Gurugram (Gurgaon) news covering civic agencies, traffic, real estate, corporate hubs, neighbourhood issues and Haryana updates.";
  const start = llms.indexOf(newsLine);
  assert.ok(start !== -1);
  assert.ok(
    llms.slice(start + newsLine.length).startsWith(`\n- ${GURUGRAM_CIVIC_UPDATES_LLMS_LINE}`)
  );
}

// 13 Dec 2026: group-specific tracker anchors for English traffic and school stories.
{
  const traffic = civicUpdatesArticleLink({
    slug: "varanasi-babatpur-rajghat-traffic-dec12-2026",
    title: "Varanasi Babatpur traffic plan: Rajghat restriction from noon December 12",
    category: "India, Uttar Pradesh, Varanasi",
    language: "en",
  });
  assert.deepEqual(traffic, {
    href: `${CIVIC_UPDATES_PATH}#civic-traffic`,
    label: "Varanasi traffic diversions today: all current advisories",
  });
  const exams = civicUpdatesArticleLink({
    slug: "varanasi-maldahiya-mgkvp-dec14-exams-postponed-2026",
    title: "Varanasi Maldahiya: MGKVP postpones December 14 exams",
    category: "India, Uttar Pradesh, Varanasi, Education",
    language: "en",
  });
  assert.deepEqual(exams, {
    href: `${CIVIC_UPDATES_PATH}#civic-schools`,
    label: "Varanasi school and exam notices: all current updates",
  });
  const hindiSchool = civicUpdatesArticleLink({
    slug: "varanasi-school-chhutti",
    title: "वाराणसी में स्कूल की छुट्टी",
    language: "hi",
  });
  assert.deepEqual(hindiSchool, {
    href: CIVIC_UPDATES_PATH,
    label: CIVIC_UPDATES_ARTICLE_LABEL,
  });
  for (const label of [traffic?.label || "", exams?.label || ""]) {
    assert.equal(label.includes("\u2014"), false);
    assert.equal(label.includes("\u2013"), false);
  }
}
