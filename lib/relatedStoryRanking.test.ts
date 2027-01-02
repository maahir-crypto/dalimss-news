import assert from "node:assert/strict";
import { rankRelatedStories, relatedSearchTerms, specificRelatedCategories } from "./relatedStoryRanking";

const source = {
  id: 1,
  slug: "army-agniveer-rally-varanasi",
  title: "Army to Hold Agniveer Recruitment Rally in Varanasi",
  category: "India, Varanasi",
  tags: "Agniveer, Army",
};
const rows = [
  { id: 2, slug: "gurugram-carnival", title: "Gurugram family carnival", category: "India, Gurugram" },
  { id: 3, slug: "varanasi-traffic", title: "Varanasi traffic diversions", category: "Varanasi" },
  { id: 4, slug: "army-agniveer-registration", title: "Agniveer recruitment registration begins", category: "India, Varanasi", tags: "Agniveer" },
  source,
  { id: 3, slug: "varanasi-traffic", title: "Varanasi traffic diversions", category: "Varanasi" },
];
assert.deepEqual(specificRelatedCategories("India, Varanasi"), ["Varanasi"]);
assert.deepEqual(specificRelatedCategories("India"), ["India"]);
assert.deepEqual(rankRelatedStories(source, rows).map((r) => r.id), [4, 3, 2]);
assert.deepEqual(relatedSearchTerms(source.title), ["army", "agniveer", "recruitment", "rally"]);

const hindi = { id: 10, slug: "hindi-school", title: "गोरखपुर स्कूलों में शीतकालीन अवकाश", category: "Purvanchal" };
const hindiRows = [
  { id: 11, slug: "hindi-weather", title: "बलिया में मौसम का पूर्वानुमान", category: "Purvanchal" },
  { id: 12, slug: "hindi-holidays", title: "गोरखपुर के स्कूलों में शीतकालीन अवकाश बढ़ा", category: "Purvanchal" },
];
assert.equal(rankRelatedStories(hindi, hindiRows)[0].id, 12);
console.log("relatedStoryRanking.test.ts ok");
