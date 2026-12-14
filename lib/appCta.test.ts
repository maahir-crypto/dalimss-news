import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  appCtaCopy,
  appCtaForStory,
  appCtaPlacement,
  appHubLink,
  appPlayUrl,
  appStoreUrl,
} from "./appCta";

const PLAY =
  "https://play.google.com/store/apps/details?id=com.dalimss.dalimss_news&referrer=";

// Link format
assert.equal(
  appPlayUrl({ medium: "inline", campaign: "varanasi", content: "article" }),
  `${PLAY}utm_source%3Dwebsite%26utm_medium%3Dinline%26utm_campaign%3Dvaranasi_launch%26utm_content%3Darticle`
);
assert.equal(
  appPlayUrl({ medium: "footer", campaign: "india", content: "app_page" }),
  `${PLAY}utm_source%3Dwebsite%26utm_medium%3Dfooter%26utm_campaign%3Dindia_launch%26utm_content%3Dapp_page`
);

// Copy
assert.equal(
  appCtaCopy("varanasi", "en"),
  "Varanasi news in 60 words, with sources. Free app for Android and iPhone."
);
assert.equal(
  appCtaCopy("varanasi", "hi"),
  "वाराणसी की खबरें 60 शब्दों में, सोर्स के साथ। फ्री ऐप, Android और iPhone पर।"
);
assert.equal(
  appCtaCopy("gurgaon", "en"),
  "Gurugram news in 60 words, with sources. Free app for Android and iPhone."
);
assert.equal(
  appCtaCopy("generic", "en"),
  "News in 60 words, with sources. Free app for Android and iPhone."
);
for (const city of ["varanasi", "gurgaon", "purvanchal", "generic"] as const) {
  for (const lang of ["en", "hi"] as const) {
    assert.equal(appCtaCopy(city, lang).includes("\u2014"), false);
  }
}

// City from the story
const varanasi = appCtaForStory({
  title: "Varanasi library timings extended for exam season",
  slug: "varanasi-library-timings-extended-dec10-2026",
  category: "Varanasi",
  language: "en",
});
assert.ok(varanasi);
assert.equal(varanasi.city, "varanasi");
assert.ok(varanasi.href.includes("utm_medium%3Dinline"));
assert.ok(varanasi.href.includes("utm_campaign%3Dvaranasi_launch"));
assert.ok(varanasi.href.includes("utm_content%3Darticle"));

const gurugram = appCtaForStory({
  title: "Gurugram school winter timings announced",
  slug: "gurugram-school-winter-timings-dec10-2026",
  category: "Gurugram",
  language: "en",
});
assert.equal(gurugram?.city, "gurgaon");
assert.ok(gurugram?.href.includes("utm_campaign%3Dgurgaon_launch"));

const purvanchal = appCtaForStory({
  title: "बलिया में नई बस सेवा शुरू",
  slug: "ballia-new-bus-service-dec10-2026",
  category: "Purvanchal",
  language: "hi",
});
assert.equal(purvanchal?.city, "purvanchal");
assert.equal(purvanchal?.lang, "hi");
assert.ok(purvanchal?.text.includes("फ्री ऐप, Android और iPhone पर"));

const generic = appCtaForStory({
  title: "IGNOU re-registration date extended",
  slug: "ignou-re-registration-extended",
  category: "Education",
  language: "en",
});
assert.equal(generic?.city, "generic");
assert.equal(generic?.text, "News in 60 words, with sources. Free app for Android and iPhone.");

// Hard news and sensitive stories get no box
for (const title of [
  "Varanasi theft case: accused held after robbery at jewellery shop",
  "Gurugram kidnapping of trader, police register FIR",
  "Varanasi road accident kills two",
]) {
  assert.equal(
    appCtaForStory({ title, slug: "x", category: "Varanasi", language: "en" }),
    null,
    title
  );
}
assert.equal(
  appCtaForStory({ title: "Anything", slug: "x", category: "Crime", language: "en" }),
  null
);

// Placement: Latest Stories sits between the below-article ad and the box
assert.equal(
  appCtaPlacement({ hasLatestStories: true, hasRelatedBlock: true, partnerBeforeRelated: false }),
  "before-related"
);
assert.equal(
  appCtaPlacement({ hasLatestStories: false, hasRelatedBlock: true, partnerBeforeRelated: false }),
  "after-related"
);
assert.equal(
  appCtaPlacement({ hasLatestStories: true, hasRelatedBlock: true, partnerBeforeRelated: true }),
  "after-related"
);
assert.equal(
  appCtaPlacement({ hasLatestStories: false, hasRelatedBlock: false, partnerBeforeRelated: false }),
  null
);
assert.equal(
  appCtaPlacement({ hasLatestStories: true, hasRelatedBlock: false, partnerBeforeRelated: true }),
  null
);

// Article page wiring: the box renders only after the below-article ad and
// Latest Stories, and never beside an AdSlot.
{
  const src = readFileSync(
    new URL("../pages/articles/[slug].tsx", import.meta.url),
    "utf8"
  );
  const belowAd = src.indexOf('name="below-article"');
  const latest = src.indexOf("<LatestStories");
  const box = src.indexOf('appCtaSlot === "before-related"');
  const related = src.indexOf("<RelatedArticles");
  assert.ok(belowAd > 0 && latest > belowAd && box > latest && related > box);
  assert.ok(src.indexOf('appCtaSlot === "after-related"') > related);
}

// App Store link carries the same UTM values as the Play link
assert.equal(
  appStoreUrl({
    medium: "inline",
    campaign: "varanasi",
    content: "article_mid",
    source: "dalimss_news",
  }),
  "https://apps.apple.com/in/app/dalimss-news/id6846127204?utm_source=dalimss_news&utm_medium=inline&utm_campaign=varanasi_launch&utm_content=article_mid"
);
assert.ok(varanasi.iosHref.includes("utm_content=article"));
assert.ok(varanasi.iosHref.startsWith("https://apps.apple.com/"));
assert.equal(purvanchal?.iosButton, "App Store से डाउनलोड करें");

// Component: reserved minimum height, never a fixed height or clipped content,
// plain label, no ad wording, no popup, both store links present
{
  const src = readFileSync(
    new URL("../components/AppInstallCta.tsx", import.meta.url),
    "utf8"
  );
  assert.ok(/min-h-\[\d+px\]/.test(src));
  assert.equal(/(^|[\s"'])(md:|sm:)?h-\[\d+px\]/.test(src.replace(/min-h-/g, "minX")), false);
  assert.equal(/overflow-hidden|line-clamp|max-h-/.test(src), false);
  assert.ok(src.includes("not-prose"));
  assert.ok(src.includes("cta.iosHref"));
}

// assetlinks.json: production package only
{
  const links = JSON.parse(
    readFileSync(new URL("../public/.well-known/assetlinks.json", import.meta.url), "utf8")
  );
  assert.equal(links.length, 1);
  assert.equal(links[0].target.package_name, "com.dalimss.dalimss_news");
  assert.equal(links[0].target.sha256_cert_fingerprints.length, 1);
}

// Hub links
assert.equal(
  appHubLink("varanasi")?.href,
  "https://app.dalimss.news/varanasi?utm_source=website&utm_medium=banner&utm_campaign=varanasi_launch&utm_content=hub"
);
assert.equal(
  appHubLink("gurugram")?.href,
  "https://app.dalimss.news/gurugram?utm_source=website&utm_medium=banner&utm_campaign=gurgaon_launch&utm_content=hub"
);
assert.equal(appHubLink("gurugram")?.text, "Gurugram news in 60 words, with sources. Free app for Android and iPhone.");
assert.equal(appHubLink("bhu"), null);

console.log("appCta tests passed");
