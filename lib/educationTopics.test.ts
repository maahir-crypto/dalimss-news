import assert from "node:assert/strict";
import {
  EDUCATION_TOPICS,
  buildEducationTodayBlock,
  educationTopicCounts,
  educationTopicIsIndexable,
  getEducationTopic,
  matchesEducationTopic,
  EDUCATION_HUB_FAQS,
} from "./educationTopics";

const ugc = getEducationTopic("ugc-net");
assert.ok(ugc);
assert.equal(matchesEducationTopic(ugc!, { title: "UGC NET December 2026 admit card out", slug: "x" }), true);
assert.equal(matchesEducationTopic(ugc!, { title: "x", slug: "ugc-net-city-slip-december-2026" }), true);
assert.equal(matchesEducationTopic(ugc!, { title: "UGC equity rules", slug: "ugc-equity" }), false);
const jee = getEducationTopic("jee")!;
assert.equal(matchesEducationTopic(jee, { title: "Jeep Compass price", slug: "jeep-compass-price" }), false);
assert.equal(matchesEducationTopic(jee, { title: "JEE Main 2027 session 1", slug: "jee-main-2027" }), true);
const neet = getEducationTopic("neet")!;
assert.equal(matchesEducationTopic(neet, { title: "Neeta Ambani event", slug: "neeta-event" }), false);
assert.equal(getEducationTopic("varanasi"), undefined);
assert.equal(new Set(EDUCATION_TOPICS.map((t) => t.slug)).size, EDUCATION_TOPICS.length);
for (const topic of EDUCATION_TOPICS) {
  assert.ok(!/\u2014/.test(topic.h1 + topic.seoTitle + topic.description + topic.intro), topic.slug);
  assert.match(topic.slug, /^[a-z0-9-]+$/);
}
for (const faq of EDUCATION_HUB_FAQS) assert.ok(!/\u2014/.test(faq.question + faq.answer));

const counts = educationTopicCounts([
  { title: "CBSE date sheet 2027", slug: "cbse-date-sheet-2027" },
  { title: "UP Board practicals", slug: "up-board-practicals" },
]);
assert.equal(counts.cbse, 1);
assert.equal(counts["board-exams"], 2);
assert.equal(educationTopicIsIndexable(2), false);
assert.equal(educationTopicIsIndexable(3), true);

const now = "2026-12-10T15:00:00.000Z";
const fresh = buildEducationTodayBlock({
  now,
  stories: [{ slug: "a", title: "A", publishedAt: "2026-12-10T10:00:00.000Z" }],
});
assert.equal(fresh?.heading, "Education news today: Thursday, 10 December 2026");
const stale = buildEducationTodayBlock({
  now,
  stories: [{ slug: "a", title: "A", publishedAt: "2026-12-01T10:00:00.000Z" }],
});
assert.equal(stale?.heading, "Latest education news");
assert.equal(buildEducationTodayBlock({ now, stories: [] }), null);
const gu = getEducationTopic("gurugram-university")!;
assert.equal(matchesEducationTopic(gu, { title: "x", slug: "gurugram-university-final-pg-timetable-january-3-notice-20261208" }), true);
assert.equal(matchesEducationTopic(gu, { title: "Gurugram MCG order", slug: "gurugram-mcg-order" }), false);
for (const slug of ["results", "admissions", "haryana-board", "school-holidays"]) {
  assert.ok(getEducationTopic(slug), slug);
}
const results = getEducationTopic("results")!;
assert.equal(matchesEducationTopic(results, { title: "CBSE Class 12 result 2027 date", slug: "cbse-class-12-result-2027" }), true);
assert.equal(matchesEducationTopic(results, { title: "CBSE date sheet", slug: "cbse-date-sheet" }), false);
const admissions = getEducationTopic("admissions")!;
assert.equal(matchesEducationTopic(admissions, { title: "IGNOU January 2027 admissions open", slug: "ignou-january-2027-admissions" }), true);
const haryana = getEducationTopic("haryana-board")!;
assert.equal(matchesEducationTopic(haryana, { title: "Haryana Board Class 10 date sheet", slug: "haryana-board-class-10" }), true);
assert.equal(matchesEducationTopic(haryana, { title: "Gurugram MCG order", slug: "gurugram-mcg" }), false);
const holidays = getEducationTopic("school-holidays")!;
assert.equal(matchesEducationTopic(holidays, { title: "Varanasi schools closed for cold wave", slug: "varanasi-schools-closed" }), true);
assert.equal(educationTopicIsIndexable(2), false);
console.log("educationTopics.test.ts ok");
