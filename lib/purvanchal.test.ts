import assert from "node:assert/strict";
import { PURVANCHAL_DISTRICTS, purvanchalArticleWhere, purvanchalDistrictsForArticle } from "./purvanchal";

const article = { language: "hi", category: "India, pURVANCHAL", slug: "gorakhpur-school-notice", tags: null };
assert.equal(PURVANCHAL_DISTRICTS.length, 16);
assert.equal(new Set(PURVANCHAL_DISTRICTS.map((district) => district.slug)).size, 16);
assert.deepEqual(purvanchalDistrictsForArticle({ ...article, language: "en" }), []);
assert.deepEqual(purvanchalDistrictsForArticle({ ...article, category: "Education" }), []);
assert.deepEqual(purvanchalDistrictsForArticle(article), ["gorakhpur"]);
assert.deepEqual(purvanchalDistrictsForArticle({ ...article, slug: "notice", tags: "DEORIA, Education" }), ["deoria"]);
assert.deepEqual(purvanchalDistrictsForArticle({ ...article, slug: "notice", tags: "Sant Kabir Nagar" }), ["sant-kabir-nagar"]);
assert.deepEqual(purvanchalDistrictsForArticle({ ...article, slug: "unknown-notice", tags: "Unknown" }), []);
assert.deepEqual(purvanchalDistrictsForArticle({ ...article, slug: "varanasi-notice" }), []);
assert.deepEqual(purvanchalDistrictsForArticle({ ...article, slug: "gorakhpurish-notice" }), []);
assert.deepEqual(purvanchalDistrictsForArticle({ ...article, tags: "Ballia" }), ["gorakhpur", "ballia"]);
assert.deepEqual(purvanchalArticleWhere("unknown").OR, []);
console.log("purvanchal.test.ts ok");
