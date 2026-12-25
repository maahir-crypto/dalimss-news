import assert from "node:assert/strict";
import {
  TOPIC_HUBS,
  articleMatchesTopicHub,
  latestTopicHubLastMod,
  topicHubArticleWhere,
  topicHubKeywordWhere,
  topicHubPathsForArticle,
} from "./topicHubs";

const varanasi = TOPIC_HUBS.varanasi;
const bhu = TOPIC_HUBS.bhu;

{
  const clauses = topicHubKeywordWhere("Varanasi");
  const serialized = JSON.stringify(clauses);
  assert.equal(serialized.includes("content"), false);
  assert.ok(serialized.includes("title"));
  assert.ok(serialized.includes("slug"));
  assert.ok(serialized.includes("metaDescription"));
  assert.ok(serialized.includes("category"));
  const where = JSON.stringify(topicHubArticleWhere(varanasi));
  assert.equal(where.includes('"content"'), false);
}

{
  assert.equal(
    articleMatchesTopicHub(varanasi, {
      title: "Varanasi traffic diversion near Cantt",
      slug: "varanasi-traffic-diversion",
      category: "Varanasi",
    }),
    true
  );
  assert.equal(
    articleMatchesTopicHub(varanasi, {
      title: "Delhi metro update",
      slug: "delhi-metro-update",
      category: "India",
      metaDescription: "A note about trains in the capital.",
    }),
    false
  );
  assert.equal(
    articleMatchesTopicHub(bhu, {
      title: "Campus notes from another city",
      slug: "campus-notes",
      category: "Education",
    }),
    true
  );
  assert.deepEqual(
    topicHubPathsForArticle({
      language: "en",
      title: "BHU flower show on campus",
      slug: "bhu-flower-show",
      category: "Varanasi",
    }).includes("/bhu-news"),
    true
  );
  assert.deepEqual(
    topicHubPathsForArticle({
      language: "en",
      title: "Airport expansion briefing",
      slug: "national-airport-briefing",
      category: "India",
    }).includes("/varanasi-news"),
    false
  );
}

{
  const older = new Date("2026-12-20T00:00:00.000Z");
  const newer = new Date("2026-12-25T00:00:00.000Z");
  const fallback = new Date("2026-12-01T00:00:00.000Z");
  assert.equal(
    latestTopicHubLastMod(
      TOPIC_HUBS["kashi-vishwanath"],
      [
        {
          title: "Kashi Vishwanath corridor update",
          slug: "kashi-vishwanath-corridor-update",
          lastmod: older,
        },
        {
          title: "Kashi Vishwanath darshan timing",
          slug: "kashi-vishwanath-darshan-timing",
          lastmod: newer,
        },
      ],
      fallback
    )?.toISOString(),
    newer.toISOString()
  );
  assert.equal(
    latestTopicHubLastMod(TOPIC_HUBS["varanasi-airport"], [], fallback),
    fallback
  );
}

console.log("topicHubs.test.ts ok");
