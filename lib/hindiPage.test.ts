import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const page = readFileSync(new URL("../pages/hindi/index.tsx", import.meta.url), "utf8");
const feed = readFileSync(new URL("../pages/hindi/feed.xml.ts", import.meta.url), "utf8");

assert.match(page, /twitter:image/);
assert.match(page, /<h2[\s\S]*ताजा खबरें/);
assert.match(page, /पूर्वांचल और पूर्वी उत्तर प्रदेश/);
assert.equal(page.includes("\u2014"), false);
assert.equal(page.includes("\u2013"), false);

const descriptionMatch = page.match(
  /const PAGE_DESCRIPTION =\s*"([^"]+)"/
);
assert.ok(descriptionMatch);
assert.ok(descriptionMatch![1].length <= 155, descriptionMatch![1]);
assert.ok(descriptionMatch![1].includes("पूर्वांचल"));
assert.ok(descriptionMatch![1].includes("पूर्वी उत्तर प्रदेश"));
assert.equal(descriptionMatch![1].includes("वाराणसी"), false);
assert.equal(/varanasi/i.test(descriptionMatch![1]), false);

const introMatch = page.match(
  /<p className="mt-2 max-w-3xl text-sm text-gray-600">\s*([^<]+)/
);
assert.ok(introMatch);
assert.equal(introMatch![1].includes("वाराणसी"), false);

assert.match(feed, /पूर्वांचल और पूर्वी उत्तर प्रदेश/);
assert.equal(feed.includes("वाराणसी"), false);

console.log("hindiPage.test.ts ok");
