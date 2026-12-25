import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PURVANCHAL_DISTRICTS } from "./purvanchal";
import { TOPIC_HUBS } from "./topicHubs";
import { hubPageShowsLeadRail } from "./pagination";
import {
  englishHubOlderStoriesCopy,
  hubUpdatedLabel,
  latestArticleIso,
  purvanchalHubCopy,
  purvanchalOlderStoriesCopy,
} from "./hubSeo";

assert.equal(latestArticleIso([]), null);
assert.equal(latestArticleIso([{ createdAt: null }, { createdAt: "bad" }]), null);
assert.equal(
  latestArticleIso([
    { createdAt: "2026-12-03T10:00:00.000Z" },
    { createdAt: "2026-12-04T03:45:00.000Z" },
    { createdAt: "2026-12-01T00:00:00.000Z" },
  ]),
  "2026-12-04T09:15:00.000+05:30"
);
assert.match(hubUpdatedLabel("2026-12-04T03:45:00.000Z"), /^4 December 2026.*9:15.*IST$/);

const hub = purvanchalHubCopy();
const district = purvanchalHubCopy({ nameEn: "Gorakhpur", nameHi: "गोरखपुर" });
const latin = /[A-Za-z]/g;
for (const copy of [hub, district]) {
  // Hindi only in title (apart from the brand), H1 and intro.
  assert.equal(copy.title.replace(" | Dalimss News", "").match(latin), null);
  assert.equal(copy.h1.match(latin), null);
  assert.equal(copy.intro.replace("Dalimss News", "").match(latin), null);
  assert.ok(!/\u2014/.test(copy.title + copy.h1 + copy.intro + copy.metaDescription));
}
assert.ok(hub.title.includes("पूर्वांचल समाचार"));
assert.ok(hub.title.includes("पूर्वी उत्तर प्रदेश"));
assert.ok(hub.metaDescription.includes("Eastern UP"));
assert.ok(district.title.startsWith("गोरखपुर समाचार"));
assert.ok(district.metaDescription.includes("Gorakhpur news in Hindi"));

assert.equal(hubPageShowsLeadRail(1), true);
assert.equal(hubPageShowsLeadRail(2), false);
const gurugram = englishHubOlderStoriesCopy(TOPIC_HUBS.gurugram.title, 2);
assert.equal(gurugram.h1, "Gurugram news: older stories, page 2");
assert.equal(
  gurugram.title,
  "Gurugram News: Older Stories, Page 2 | Dalimss News"
);
assert.equal(
  gurugram.description,
  "This page lists older Gurugram stories, page 2."
);
assert.equal(
  TOPIC_HUBS.gurugram.h1,
  "Gurugram (Gurgaon) News Today"
);
assert.equal(
  TOPIC_HUBS.gurugram.seoTitle,
  "Gurugram (Gurgaon) News Today: Latest Updates | Dalimss News"
);
assert.equal(
  TOPIC_HUBS.gurugram.description,
  "Gurugram (Gurgaon) news today from Dalimss News: MCG, GMDA, traffic, police, courts, power cuts, AQI, Metro and property orders, updated through the day."
);
assert.equal(TOPIC_HUBS.gurugram.cityTodayLimit, 12);
assert.equal(TOPIC_HUBS.gurugram.cityTodayDated, true);
assert.equal(TOPIC_HUBS.varanasi.cityTodayDated, true);
assert.equal(TOPIC_HUBS.varanasi.cityTodayLimit, 12);
assert.equal(TOPIC_HUBS.varanasi.place?.name, "Varanasi");
const varanasi = englishHubOlderStoriesCopy(TOPIC_HUBS.varanasi.title, 3);
assert.equal(varanasi.h1, "Varanasi news: older stories, page 3");
assert.equal(
  varanasi.title,
  "Varanasi News: Older Stories, Page 3 | Dalimss News"
);
assert.equal(
  varanasi.description,
  "This page lists older Varanasi stories, page 3."
);
assert.equal(
  TOPIC_HUBS.varanasi.h1,
  "Varanasi News Today: Latest Banaras News"
);
assert.ok(TOPIC_HUBS.varanasi.description.length <= 155);
assert.equal(TOPIC_HUBS.varanasi.description.includes("\u2014"), false);
assert.equal(TOPIC_HUBS.varanasi.description.includes("\u2013"), false);
for (const topic of Object.values(TOPIC_HUBS)) {
  const copy = englishHubOlderStoriesCopy(topic.title, 2);
  const blob = `${copy.h1}\n${copy.title}\n${copy.description}`;
  assert.equal(/\b(today|latest)\b/i.test(blob), false, topic.slug);
  assert.equal(/[\u2013\u2014]/.test(blob), false, topic.slug);
  assert.match(copy.h1, /older stories, page 2$/);
  assert.match(copy.title, /\| Dalimss News$/);
  assert.match(copy.description, /lists older .+ stories, page 2/);
}
const olderIndex = purvanchalOlderStoriesCopy(undefined, 2);
assert.equal(hub.h1, "पूर्वांचल समाचार: पूर्वी उत्तर प्रदेश की आज की ताजा खबरें");
assert.equal(olderIndex.h1, "पूर्वांचल समाचार: पुरानी खबरें, पृष्ठ 2");
assert.equal(
  olderIndex.title,
  "पूर्वांचल समाचार: पुरानी खबरें, पृष्ठ 2 | Dalimss News"
);
assert.equal(
  olderIndex.description,
  "पूर्वांचल की पुरानी खबरों की सूची, पृष्ठ 2."
);
assert.equal(/ताजा|आज|today|latest/i.test(`${olderIndex.h1}\n${olderIndex.title}\n${olderIndex.description}`), false);
const gorakhpur = PURVANCHAL_DISTRICTS.find((item) => item.slug === "gorakhpur");
assert.ok(gorakhpur);
const olderDistrict = purvanchalOlderStoriesCopy(gorakhpur, 4);
assert.equal(district.h1, "गोरखपुर समाचार: आज की ताजा खबरें");
assert.equal(olderDistrict.h1, "गोरखपुर समाचार: पुरानी खबरें, पृष्ठ 4");
assert.equal(
  olderDistrict.title,
  "गोरखपुर समाचार: पुरानी खबरें, पृष्ठ 4 | Dalimss News"
);
assert.equal(
  olderDistrict.description,
  "गोरखपुर की पुरानी खबरों की सूची, पृष्ठ 4."
);
assert.equal(/ताजा|आज/.test(`${olderDistrict.h1}\n${olderDistrict.description}`), false);
const topicPage = readFileSync(
  new URL("../components/TopicHubPage.tsx", import.meta.url),
  "utf8"
);
const purvanchalPage = readFileSync(
  new URL("../components/PurvanchalHubPage.tsx", import.meta.url),
  "utf8"
);
assert.match(topicPage, /hubPageShowsLeadRail\(page\) && cityToday/);
assert.match(topicPage, /hubPageShowsLeadRail\(page\) \? \([\s\S]*<LatestStories/);
assert.match(topicPage, /englishHubOlderStoriesCopy\(hub\.title, page\)/);
assert.match(topicPage, /hub\.seoTitle \|\|/);
assert.match(purvanchalPage, /purvanchalOlderStoriesCopy\(district, page\)/);
assert.match(purvanchalPage, /rel="canonical"/);
console.log("hubSeo.test.ts ok");
