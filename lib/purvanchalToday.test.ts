import assert from "node:assert/strict";
import {
  PURVANCHAL_HUB_FAQS,
  buildPurvanchalTodayBlock,
  formatHindiDate,
  formatHindiTime,
} from "./purvanchalToday";

assert.equal(formatHindiTime("2026-12-10T10:35:00.000Z"), "10 दिसंबर, 16:05 IST");
assert.equal(formatHindiDate("2026-12-10T15:00:00.000Z"), "गुरुवार, 10 दिसंबर 2026");
assert.equal(formatHindiTime("bad"), "");
const now = "2026-12-10T15:00:00.000Z";
const fresh = buildPurvanchalTodayBlock({
  placeHi: "पूर्वांचल",
  now,
  stories: [
    { slug: "b", title: "B", publishedAt: "2026-12-09T10:00:00.000Z" },
    { slug: "a", title: "A", publishedAt: "2026-12-10T10:35:00.000Z" },
  ],
});
assert.equal(fresh?.heading, "आज की पूर्वांचल खबरें: गुरुवार, 10 दिसंबर 2026");
assert.equal(fresh?.items[0].slug, "a");
assert.equal(fresh?.items[0].label, "10 दिसंबर, 16:05 IST");
assert.equal(fresh?.items[0].dateTime, "2026-12-10T16:05:00.000+05:30");
const stale = buildPurvanchalTodayBlock({
  placeHi: "बलिया",
  now,
  stories: [{ slug: "a", title: "A", publishedAt: "2026-12-01T10:00:00.000Z" }],
});
assert.equal(stale?.heading, "बलिया की ताजा खबरें");
assert.equal(buildPurvanchalTodayBlock({ placeHi: "x", now, stories: [] }), null);
for (const faq of PURVANCHAL_HUB_FAQS) assert.ok(!/\u2014/.test(faq.question + faq.answer));
console.log("purvanchalToday.test.ts ok");
