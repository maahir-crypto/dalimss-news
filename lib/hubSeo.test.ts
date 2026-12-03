import assert from "node:assert/strict";
import { hubUpdatedLabel, latestArticleIso, purvanchalHubCopy } from "./hubSeo";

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
console.log("hubSeo.test.ts ok");
