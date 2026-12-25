import assert from "node:assert/strict";
import { isHomeTechAutoGuide } from "./homeTechAuto";

assert.equal(
  isHomeTechAutoGuide({
    slug: "kent-grand-111192-price-13499",
    title: "KENT Grand RO purifier price: Rs 13,499 for the new 111192 model",
    tags: "KENT, Water purifier, RO purifier, Home appliances",
    category: "Technology",
  }),
  true
);
assert.equal(
  isHomeTechAutoGuide({
    slug: "crompton-energion-grace-pro-bldc-5s-6499-6999",
    title: "Crompton Energion Grace Pro BLDC 5S fan: 34 W, 225 CMM and nine finishes from Rs 6,499",
    tags: "Crompton, Ceiling fan, BLDC fan, Home appliances",
    category: "Technology",
  }),
  true
);
assert.equal(
  isHomeTechAutoGuide({
    slug: "kent-amber-ac-chimney-13899-to-15499",
    title: "KENT Amber AC Chimney guide: 1,400 m3/hr suction in every size, from Rs 13,899",
    tags: "KENT, Chimney, Home appliances",
    category: "Technology",
  }),
  true
);
assert.equal(
  isHomeTechAutoGuide({
    slug: "samsung-washing-machine-price-list-india",
    title: "Samsung washing machine price list India",
    tags: "Samsung, Washing machines, Price list",
    category: "Technology",
  }),
  true
);
assert.equal(
  isHomeTechAutoGuide({
    slug: "lock-upp-season-2-release-date-netflix",
    title: "Lock Upp season 2 release date: 16 January 2027 on Netflix",
    tags: "Lock Upp, Netflix",
    category: "Technology",
  }),
  false
);
assert.equal(
  isHomeTechAutoGuide({
    slug: "lg-washer-ie-e02-e10-water-supply-checks",
    title: "LG washer IE, E02 or E10: water-supply checks before service",
    tags: "LG, washing machine, error codes",
    category: "Technology",
  }),
  false
);

console.log("homeTechAuto.test.ts ok");
