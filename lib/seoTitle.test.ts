import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CATEGORIES } from "./categories";
import {
  HUB_BREADCRUMB_LIST_NAMES,
  articleBreadcrumbName,
  articleDocumentTitle,
  articleMetaDescription,
  metaDescription,
  breadcrumbListJsonLd,
  trimTitleAtWordBoundary,
} from "./seo";

const VIVO =
  "vivo phone price list India: Rs 13,999 to Rs 2,19,999 for T5e to X Fold6";
const MONITOR =
  "Samsung monitor price list India: Rs 6,199 to Rs 1,73,999 for Essential, ViewFinity, smart and Odyssey";
const WASHER_META = "Samsung washing machine price list: Rs 9,990 to Rs 3,19,000";
const WASHER_HEADLINE =
  "Samsung washing machine price list India: Rs 9,990 to Rs 3,19,000 for semi automatic, top load and front load";

function assertWordBoundary(full: string): void {
  const cut = trimTitleAtWordBoundary(full, 60);
  assert.ok(cut.length <= 60, `length ${cut.length} for ${cut}`);
  assert.equal(cut.includes("..."), false);
  assert.equal(cut.includes("\u2026"), false);
  assert.equal(full.startsWith(cut), true);
  if (full.length > 60) {
    assert.equal(full.charAt(cut.length), " ");
  }
}

{
  assertWordBoundary(VIVO);
  assertWordBoundary(MONITOR);
  assert.equal(trimTitleAtWordBoundary(WASHER_META, 60), WASHER_META);
  assert.equal(trimTitleAtWordBoundary("A".repeat(80), 60).length, 60);
  const sixty = "A".repeat(60);
  assert.equal(trimTitleAtWordBoundary(sixty, 60), sixty);
}

{
  assert.equal(articleBreadcrumbName(VIVO, VIVO), VIVO);
  assert.equal(articleBreadcrumbName(VIVO, VIVO).includes("..."), false);
  assert.equal(articleBreadcrumbName(WASHER_META, WASHER_HEADLINE), WASHER_META);
  assert.equal(
    articleBreadcrumbName(WASHER_HEADLINE.slice(0, 50), WASHER_HEADLINE),
    WASHER_HEADLINE
  );
  assert.equal(articleBreadcrumbName(null, VIVO), VIVO);
  assert.equal(articleBreadcrumbName("   ", MONITOR).includes("..."), false);
}

{
  const ampere =
    "Ampere Nexus electric scooter price in India: variants range from Rs 1.10 lakh to Rs 1.30 lakh";
  const trimmed = trimTitleAtWordBoundary(ampere, 60);
  assert.ok(trimmed.length <= 60);
  assert.equal(/\b(from|to)$/i.test(trimmed), false, trimmed);
  assert.equal(
    trimTitleAtWordBoundary("Bike prices drop this week across all dealers from Rs 50,000", 50),
    "Bike prices drop this week across all dealers"
  );
  assert.equal(
    /\bto$/.test(trimTitleAtWordBoundary(VIVO, 40)),
    false
  );
}

{
  assert.equal(
    trimTitleAtWordBoundary("City desk files a long update after midnight downtown", 35),
    "City desk files a long update"
  );
  assert.equal(
    trimTitleAtWordBoundary("The committee will brief reporters on midnight downtown", 37),
    "The committee will brief reporters"
  );
  assert.equal(
    trimTitleAtWordBoundary("Crowd control near midnight downtown", 18),
    "Crowd control"
  );
  assert.equal(
    trimTitleAtWordBoundary("Hearing scheduled amid midnight downtown", 22),
    "Hearing scheduled"
  );
  const possessive = trimTitleAtWordBoundary(
    "Temple ritual draws devotees at Varanasi's Bulanala shrine today",
    48
  );
  assert.equal(possessive, "Temple ritual draws devotees");
  const curly = trimTitleAtWordBoundary(
    "Temple ritual draws devotees at Varanasi\u2019s Bulanala shrine today",
    48
  );
  assert.equal(curly, "Temple ritual draws devotees");
}

{
  const hindiHeadline =
    "बलिया में 26 दिसंबर को कोहरे का नारंगी अलर्ट, 27 को पीली चेतावनी, सफर से पहले देखें अपडेट";
  const hindiTitle = trimTitleAtWordBoundary(hindiHeadline, 60);
  assert.ok(hindiTitle.length <= 60, hindiTitle);
  assert.equal(hindiTitle.includes("पीली"), false, hindiTitle);
  assert.equal(/पीली$/.test(hindiTitle), false, hindiTitle);
  assert.equal(hindiHeadline.startsWith(hindiTitle), true);
  assert.equal(hindiTitle.includes("\u2026"), false);
  assert.ok(hindiTitle.length >= 24, hindiTitle);
  assert.equal(/[,\u0964]$/.test(hindiTitle), false, hindiTitle);

  const englishHeadline =
    "27 lakh mantra recitations mark Gayatri ritual at Varanasi\u2019s Bulanala temple";
  const englishTitle = trimTitleAtWordBoundary(englishHeadline, 60);
  assert.ok(englishTitle.length <= 60, englishTitle);
  assert.equal(/at Varanasi$/i.test(englishTitle), false, englishTitle);
  assert.equal(/Varanasi['\u2019]s$/i.test(englishTitle), false, englishTitle);
  assert.equal(englishHeadline.startsWith(englishTitle), true);
  assert.match(englishTitle, /Gayatri ritual$/);

  const colourCut = trimTitleAtWordBoundary(
    "District schools stay open despite yellow alert for dense fog tonight",
    52
  );
  assert.equal(/\byellow$/i.test(colourCut), false, colourCut);
}

{
  const home = { name: "Home", href: "/" };
  const varanasi = breadcrumbListJsonLd(
    [home, { name: "Varanasi News", href: "/varanasi-news" }],
    HUB_BREADCRUMB_LIST_NAMES["/varanasi-news"]
  );
  assert.equal(varanasi.name, "Varanasi News breadcrumb");
  assert.equal(varanasi.itemListElement[0].name, "Home");
  assert.equal(varanasi.itemListElement[1].name, "Varanasi News");
  assert.equal(
    varanasi.itemListElement[1].item,
    "https://dalimss.news/varanasi-news"
  );
  const gurugram = breadcrumbListJsonLd(
    [home, { name: "Gurugram News", href: "/gurugram-news" }],
    HUB_BREADCRUMB_LIST_NAMES["/gurugram-news"]
  );
  assert.equal(gurugram.name, "Gurugram News breadcrumb");
  assert.equal(gurugram.itemListElement[1].name, "Gurugram News");
  const purvanchal = breadcrumbListJsonLd(
    [
      { name: "होम", href: "/" },
      { name: "हिंदी", href: "/hindi" },
      { name: "पूर्वांचल", href: "/purvanchal-news" },
    ],
    HUB_BREADCRUMB_LIST_NAMES["/purvanchal-news"]
  );
  assert.equal(purvanchal.name, "Purvanchal News breadcrumb");
  assert.equal(purvanchal.itemListElement[2].name, "पूर्वांचल");
  const unnamed = breadcrumbListJsonLd([home, { name: "Tech", href: "/category/technology" }]);
  assert.equal("name" in unnamed, false);
  assert.equal(unnamed.itemListElement[1].name, "Tech");
  for (const listName of Object.values(HUB_BREADCRUMB_LIST_NAMES)) {
    assert.equal(listName.includes("\u2014"), false);
    assert.equal(listName.includes("\u2013"), false);
  }
  const topicHub = readFileSync(
    new URL("../components/TopicHubPage.tsx", import.meta.url),
    "utf8"
  );
  const purvanchalPage = readFileSync(
    new URL("../components/PurvanchalHubPage.tsx", import.meta.url),
    "utf8"
  );
  assert.ok(topicHub.includes("listName={HUB_BREADCRUMB_LIST_NAMES[hub.canonicalPath]}"));
  assert.ok(purvanchalPage.includes('HUB_BREADCRUMB_LIST_NAMES["/purvanchal-news"]'));
  assert.ok(purvanchalPage.includes("News breadcrumb"));
  const categoryPage = readFileSync(
    new URL("../pages/category/[slug].tsx", import.meta.url),
    "utf8"
  );
  assert.ok(categoryPage.includes("`${category.name} News breadcrumb`"));
  assert.ok(categoryPage.includes("Dalimss News Education breadcrumb"));
  const education = CATEGORIES.find((item) => item.slug === "education");
  assert.ok(education?.intro?.includes("CBSE and UP Board"));
  assert.equal(education?.intro?.includes("\u2014"), false);
}

{
  assert.equal(articleDocumentTitle("Varanasi traffic update", true), "Varanasi traffic update | Dalimss News");
  const headline = "Two-Day Water Supply Disruption in Varanasi Ahead of New Year";
  assert.equal(articleDocumentTitle(headline, true), headline);
  const long = articleDocumentTitle("Varanasi residents receive a new drinking water supply schedule from the municipal department this winter", true);
  assert.ok(long.length <= 70, long);
  const desc = metaDescription("Residents of Varanasi are set to face a two-day disruption in drinking water supply as the Jal Kal Department undertakes major maintenance work at the Bhadaini Pump House.");
  assert.ok(desc.length <= 155, desc);
  assert.equal(/\b(at|the)\.$/.test(desc), false, desc);
  assert.equal(metaDescription("Power cut in Sigra."), "Power cut in Sigra.");
  assert.equal(articleMetaDescription({ content: "VARANASI " + String.fromCharCode(8212) + " A major power cut affected homes." }), "VARANASI: A major power cut affected homes.");
}

console.log("seoTitle.test.ts ok");
