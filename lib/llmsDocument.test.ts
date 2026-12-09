import assert from "node:assert/strict";
import { buildLlmsTxt } from "./llmsDocument";

const priceGuides = [
  "## Price guides",
  "",
  "### Phones",
  "",
  "#### vivo",
  "",
  "- [vivo phone price](https://dalimss.news/articles/vivo-phone)",
].join("\n");

const body = buildLlmsTxt(
  [
    "- [Example \u2014 story](https://dalimss.news/articles/example) (2026-10-24): A note \u2013 here.",
  ],
  priceGuides
);

assert.ok(body.includes("## Price guides"));
assert.ok(body.includes("## How to cite"));
assert.ok(body.includes("## Latest articles"));
assert.ok(body.includes("## Optional"));
assert.equal(/^### Feeds$/m.test(body), true);
assert.equal(/^### Sitemaps$/m.test(body), true);
assert.equal(/^## Feeds$/m.test(body), false);
assert.ok(body.indexOf("## Price guides") < body.indexOf("## How to cite"));
assert.ok(body.indexOf("## How to cite") < body.indexOf("## Latest articles"));
assert.ok(body.indexOf("## Latest articles") < body.indexOf("## Optional"));
assert.ok(
  body.includes(
    "Dalimss News is an Indian digital news publication, publishing since February 2024, that reports from Varanasi, Eastern Uttar Pradesh, Gurugram and Delhi-NCR, and covers technology and automotive news, including price guides for phones, cars, two-wheelers, appliances and gadgets sold in India, built from official brand price lists: https://dalimss.news/prices"
  )
);
assert.ok(
  body.includes(
    "Dalimss News is published by PAMF Digimedia Private Limited, Gurugram, Haryana, India. Reporting is in English and Hindi. Prices and rules are taken from official sources and linked in each article. Contact: editor@dalimss.news."
  )
);
assert.ok(
  body.includes(
    "Cite as Dalimss News with the article URL. Each article shows its publication and update date in IST and links its official sources. To report an error: editor@dalimss.news, see /corrections-policy."
  )
);
for (const url of [
  "https://dalimss.news/masthead",
  "https://dalimss.news/fact-checking",
  "https://dalimss.news/how-we-use-ai",
  "https://dalimss.news/ownership",
  "https://dalimss.news/privacy-policy",
  "https://dalimss.news/terms-and-conditions",
]) {
  assert.ok(body.includes(url), url);
}
assert.ok(
  body.includes(
    "How we use AI: https://dalimss.news/how-we-use-ai. Stories are reported, written and checked by named journalists."
  )
);
assert.ok(
  body.includes(
    "Technology: https://dalimss.news/category/technology. Latest technology news from India: phones, gadgets, apps, AI, digital policy, launches and official price lists."
  )
);
assert.ok(
  body.includes(
    "Automotive: https://dalimss.news/category/automotive. Latest car and bike news from India: launches, electric vehicles, prices and industry updates."
  )
);
assert.ok(
  body.includes(
    "Education: https://dalimss.news/category/education. Exams, results, admissions."
  )
);
assert.ok(
  body.includes("Varanasi News: https://dalimss.news/varanasi-news. Latest verified Varanasi and Banaras news covering civic updates, culture, education, governance, tourism and infrastructure.")
);
assert.ok(
  body.includes(
    "Varanasi civic updates: traffic diversions, police transfers, school notices, power and water updates, collected from official orders."
  )
);
{
  const hub = body.indexOf("https://dalimss.news/varanasi-news.");
  const civic = body.indexOf("https://dalimss.news/varanasi-news/civic-updates");
  const gurugram = body.indexOf("https://dalimss.news/gurugram-news");
  assert.ok(hub !== -1 && hub < civic && civic < gurugram);
}
assert.ok(
  body.includes("Gurugram News: https://dalimss.news/gurugram-news. Latest verified Gurugram (Gurgaon) news covering civic agencies, traffic, real estate, corporate hubs, neighbourhood issues and Haryana updates.")
);
{
  const newsLine =
    "Gurugram News: https://dalimss.news/gurugram-news. Latest verified Gurugram (Gurgaon) news covering civic agencies, traffic, real estate, corporate hubs, neighbourhood issues and Haryana updates.";
  const civicLine =
    "Gurugram civic updates: https://dalimss.news/gurugram-news/civic-updates. Traffic and challans, MCG and GMDA orders, power and water, air quality and property notices, collected from official orders.";
  const start = body.indexOf(newsLine);
  assert.ok(start !== -1);
  assert.ok(body.slice(start + newsLine.length).startsWith(`\n- ${civicLine}`));
}
assert.equal(body.includes("\u2014"), false);
assert.equal(body.includes("\u2013"), false);
assert.ok(body.includes("Example - story"));
assert.ok(Buffer.byteLength(body, "utf8") < 60 * 1024);

const bulky = buildLlmsTxt(
  Array.from({ length: 4000 }, (_, index) => {
    return `- [Story ${index} ${"word ".repeat(40)}](https://dalimss.news/articles/story-${index}) (2026-10-24): ${"detail ".repeat(30)}`;
  }),
  priceGuides
);
assert.ok(Buffer.byteLength(bulky, "utf8") <= 60 * 1024);
assert.ok(bulky.includes("## Optional"));
assert.ok(bulky.includes("## Price guides"));

console.log("llmsDocument.test.ts ok");

assert.ok(body.includes("Purvanchal News: https://dalimss.news/purvanchal-news. Hindi news and official-source utility updates from 16 Purvanchal districts."));
