import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { articleLinkRel } from "./articleLinkRel";

assert.equal(articleLinkRel(), "noopener noreferrer");
assert.equal(articleLinkRel(null), "noopener noreferrer");
assert.equal(articleLinkRel(""), "noopener noreferrer");
assert.equal(articleLinkRel("sponsored"), "sponsored noopener noreferrer");
assert.equal(articleLinkRel("nofollow"), "nofollow noopener noreferrer");
assert.equal(articleLinkRel("ugc"), "ugc noopener noreferrer");
assert.equal(
  articleLinkRel(["sponsored", "nofollow"]),
  "sponsored nofollow noopener noreferrer"
);
assert.equal(
  articleLinkRel("sponsored nofollow ugc noopener sponsored"),
  "sponsored nofollow ugc noopener noreferrer"
);
assert.equal(articleLinkRel("NOFOLLOW\tUGC"), "nofollow ugc noopener noreferrer");
assert.equal(articleLinkRel("opener external"), "noopener noreferrer");

const source = fs.readFileSync(
  path.join(__dirname, "..", "pages", "articles", "[slug].tsx"),
  "utf8"
);
assert.match(source, /a: \(\{ href, rel, children \}: any\)/);
assert.match(source, /rel=\{articleLinkRel\(rel\)\}/);
console.log("articleLinkRel tests passed");
