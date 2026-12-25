import assert from "node:assert/strict";
import { isLegacyDailyPriceList } from "./legacyPriceList";

assert.equal(
  isLegacyDailyPriceList({
    slug: "samsung-washing-machine-price-list-india",
    title: "Samsung washing machine price list India",
    createdAt: "2026-10-24T05:26:40.085Z",
    content: "<p>" + "word ".repeat(500) + "</p>",
  }),
  false
);
assert.equal(
  isLegacyDailyPriceList({
    slug: "gold-rate-16-november-2026-ibja-999-benchmark",
    title: "Gold rate 16 November 2026: IBJA 999 at Rs 1,34,971",
    createdAt: "2026-11-16T16:08:28.636Z",
    content: "<p>" + "word ".repeat(200) + "</p>",
  }),
  false
);
assert.equal(
  isLegacyDailyPriceList({
    slug: "kent-stax-bldc-chimney-price-list-22999-to-27299",
    title: "KENT Stax BLDC Chimney price list: Rs 22,999 to Rs 27,299",
    createdAt: "2026-12-25T10:00:00.000Z",
    content: "<p>short</p>",
  }),
  false
);
assert.equal(
  isLegacyDailyPriceList({
    slug: "daily-phone-price-list-today-ab12cd",
    title: "Daily phone price list today",
    createdAt: "2026-11-10T10:00:00.000Z",
    content: "<p>" + "word ".repeat(80) + "</p>",
  }),
  true
);
assert.equal(
  isLegacyDailyPriceList({
    slug: "varanasi-job-fair-karaundi-dec15",
    title: "Varanasi job fair at Karaundi",
    createdAt: "2026-11-10T10:00:00.000Z",
    content: "<p>short news</p>",
  }),
  false
);

// Sitemap rows used to omit content. Missing content is not thin.
assert.equal(
  isLegacyDailyPriceList({
    slug: "samsung-washing-machine-price-list-india",
    title: "Samsung washing machine price list India",
    createdAt: "2026-10-24T05:26:40.085Z",
  }),
  false
);
assert.equal(
  isLegacyDailyPriceList({
    slug: "daily-phone-price-list-today-ab12cd",
    title: "Daily phone price list today",
    createdAt: "2026-11-10T10:00:00.000Z",
  }),
  false
);

// A trailing 6-digit price is not a WordPress duplicate suffix.
assert.equal(
  isLegacyDailyPriceList({
    slug: "lectrix-nduro-price-list-60350-to-104990",
    title: "Lectrix NDuro price list: Rs 60,350 to Rs 1,04,990",
    createdAt: "2026-11-10T10:00:00.000Z",
    content: "<p>" + "word ".repeat(500) + "</p>",
  }),
  false
);
assert.equal(
  isLegacyDailyPriceList({
    slug: "gaura-g6-price-list-104990",
    title: "Gaura G6 price list",
    createdAt: "2026-11-10T10:00:00.000Z",
    content: "<p>" + "word ".repeat(80) + "</p>",
  }),
  false
);
assert.equal(
  isLegacyDailyPriceList({
    slug: "bounce-infinity-price-list-115605-to-125615",
    title: "Bounce Infinity price list",
    createdAt: "2026-11-10T10:00:00.000Z",
  }),
  false
);

console.log("legacyPriceList.test.ts ok");
