import assert from "node:assert/strict";
import { categoryTextMatches, categoryValueWhere, getCategoryBySlug } from "./categories";

type C = { equals?: string; contains?: string; startsWith?: string; endsWith?: string };
function matches(text: string, slug: string): boolean {
  const t = text.toLowerCase();
  return categoryValueWhere(getCategoryBySlug(slug)!.dbValues).some(({ category }) => {
    const c: C = category;
    if (c.equals !== undefined) return t === c.equals.toLowerCase();
    if (c.contains !== undefined) return t.includes(c.contains.toLowerCase());
    if (c.startsWith !== undefined) return t.startsWith(c.startsWith.toLowerCase());
    if (c.endsWith !== undefined) return t.endsWith(c.endsWith.toLowerCase());
    return false;
  });
}

for (const value of ["India, Gurugram, Entertainment", "Entertainment", "Retail"]) {
  assert.equal(matches(value, "technology"), false, value);
  assert.equal(categoryTextMatches(value, getCategoryBySlug("technology")!.dbValues), false, value);
}
for (const value of ["AI", "ai", "India, AI", "India,AI", "AI, Technology", "India, AI, Science", "AI/ML", "Technology", "Tech"]) {
  assert.equal(matches(value, "technology"), true, value);
}
assert.equal(matches("Startup", "uttar-pradesh"), false);
assert.equal(matches("India, UP", "uttar-pradesh"), true);
assert.equal(matches("India, Education", "education"), true);
console.log("categoryValueWhere.test.ts ok");
