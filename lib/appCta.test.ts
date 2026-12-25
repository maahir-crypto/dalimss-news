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

// Crime and accident stories get the box, including theft, arrest, police
// cases, road crashes, injuries and deaths reported as news.
for (const title of [
  "Varanasi theft case: accused held after robbery at jewellery shop",
  "Gurugram kidnapping of trader, police register FIR",
  "Varanasi road accident kills two",
  "Varanasi chain snatching: two held after loot near Godowlia",
  "Gurugram crash injures three on Golf Course Road",
]) {
  assert.ok(
    appCtaForStory({ title, slug: "x", category: "Varanasi", language: "en" }),
    title
  );
  assert.ok(
    appCtaForStory({ title, slug: "x", category: "Varanasi", language: "en" }, "article_mid"),
    `${title} mid`
  );
}
assert.ok(appCtaForStory({ title: "Anything", slug: "x", category: "Crime", language: "en" }));
assert.ok(appCtaForStory({ title: "वाराणसी में चोरी, दो गिरफ्तार", slug: "x", category: "Varanasi", language: "hi" }));
assert.ok(appCtaForStory({ title: "गुरुग्राम में सड़क हादसा, दो घायल", slug: "x", category: "Gurugram", language: "hi" }));

// Live non-hard-news stories that the Pocket Jyotish keyword list hid.
// Each haystack includes the published title, slug, category and tags.
const restoredStories = [
  {
    title: "IGNOU grade card status: official portal steps and missing assignment marks",
    slug: "ignou-grade-card-status-assignment-marks-official-steps",
    category: "Education",
    tags: "IGNOU, Grade card, Assignment marks, Student services, Distance education, IGNOU grade card status",
    language: "en",
  },
  {
    title: "The Railway Men episode guide: four Netflix episodes, runtimes and Hindi audio",
    slug: "the-railway-men-episodes-runtime-netflix-india",
    category: "Entertainment",
    tags: "The Railway Men, Netflix India, YRF Entertainment, Bhopal, Kay Kay Menon, limited series",
    language: "en",
  },
  {
    title: "Varanasi Pindra: ESIC approves acquisition of about 13 acres",
    slug: "varanasi-pindra-esic-land-approval-dec14-2026",
    category: "India, Uttar Pradesh, Varanasi, Health",
    tags: "Varanasi, Pindra, ESIC, medical college, Pandeypur, health infrastructure",
    language: "en",
  },
  {
    title: "Varanasi Begampura leaves at 3:25 PM on December 14 to 17",
    slug: "varanasi-cantt-begampura-325pm-dec14-17-2026",
    category: "India, Uttar Pradesh, Varanasi, Travel",
    tags: "Varanasi, Cantt, Begampura Express, Sabarmati Express, Sarkoni, Train diversions",
    language: "en",
  },
  {
    title: "Voltas appliance delivery: report missing accessories in 48 hours",
    slug: "voltas-appliance-delivery-missing-accessories-48-hours",
    category: "Technology",
    tags: "Voltas, Appliances, Delivery, Refrigerators, Washing machines, Consumer guides",
    language: "en",
  },
  {
    title: "Kabaddi raid: how a raider scores",
    slug: "kabaddi-raid-how-a-raider-scores",
    category: "Sports",
    tags: "Kabaddi, raid, sports explainer",
    language: "en",
  },
  {
    title: "Cargo booking rules for sellers",
    slug: "cargo-booking-rules-for-sellers",
    category: "Business",
    tags: "cargo, transport, logistics",
    language: "en",
  },
];
for (const story of restoredStories) {
  const box = appCtaForStory(story);
  assert.ok(box, story.slug);
  assert.ok(appCtaForStory(story, "article_mid"), `${story.slug} mid`);
}

// Live crime and accident stories that previously lost the box
const crimeAndAccidentStories = [
  {
    title: "Six arrested near Varanasi's Machhodari Park in wedding-night theft case",
    slug: "varanasi-kotwali-machhodari-park-six-arrested-house-theft",
    category: "India, Varanasi",
    tags: "Varanasi, Kotwali, Machhodari Park, theft",
    language: "en",
  },
  {
    title: "Varanasi Sigra police arrest 14 in visitor theft case, recover Rs 57,960",
    slug: "varanasi-sigra-14-arrests-visitor-theft-nov24-2026",
    category: "India, Uttar Pradesh, Varanasi, Crime",
    tags: "Varanasi, Sigra police, Visitor theft, Dev Deepawali, Police investigation, Cash recovery",
    language: "en",
  },
  {
    title: "Lohta Hit-and-Run: Hardoi Truck Driver Ankit Pal Arrested",
    slug: "lohta-truck-driver-ankit-pal-arrested-27-sep",
    category: "Varanasi",
    tags: "Varanasi, Lohta, crime, accident, police",
    language: "en",
  },
  {
    title: "Gurugram bus stand robbery accused sent to judicial custody",
    slug: "gurugram-bus-stand-robbery-judicial-custody-december14",
    category: "India, Gurugram, Crime",
    tags: "Gurugram, robbery, police, judicial custody",
    language: "en",
  },
  {
    title: "Gurugram court to hear Pranit More cases together",
    slug: "gurugram-pranit-more-mumbai-case-transfer-december17",
    category: "India, Gurugram, Crime",
    tags: "Gurugram, Gurgaon, DLF Phase 2, Pranit More, Supreme Court, court case, FIR transfer",
    language: "en",
  },
  {
    title: "Police raid at a Varanasi warehouse",
    slug: "police-raid-varanasi-warehouse",
    category: "Varanasi",
    tags: "Varanasi, police raid",
    language: "en",
  },
  {
    title: "New Colony Murder: Man Held for Killing Retired Teacher",
    slug: "new-colony-retired-teacher-murder-arrest",
    category: "Gurugram, Crime",
    tags: "Gurugram, murder, arrest, police",
    language: "en",
  },
];
for (const story of crimeAndAccidentStories) {
  assert.ok(appCtaForStory(story), story.slug);
  assert.ok(appCtaForStory(story, "article_mid"), `${story.slug} mid`);
}

// Distressing stories, politics and non-crime court stories still get no box
const excludedStories = [
  {
    title: "Varanasi Ganga floodplains: court bars work in three zones",
    slug: "varanasi-ganga-floodplain-three-zones-dec16-2026",
    category: "India, Uttar Pradesh, Varanasi, Environment",
    tags: "Varanasi, Ganga, floodplain, Supreme Court, Uttar Pradesh, river protection",
    language: "en",
  },
  {
    title: "Girl missing in Varanasi after evening market",
    slug: "varanasi-girl-missing-evening-market",
    category: "Varanasi",
    tags: "Varanasi, missing person",
    language: "en",
  },
  {
    title: "Building collapse kills three in Gurugram",
    slug: "gurugram-building-collapse-kills-three",
    category: "Gurugram",
    language: "en",
  },
  {
    title: "Couple Killed as 12-Foot Wall Collapses in Chandpur Industrial Area",
    slug: "couple-killed-wall-collapse-chandpur-industrial-area-varanasi",
    category: "Varanasi",
    tags: "Varanasi, wall collapse, deaths",
    language: "en",
  },
  {
    title: "Sexual Assault Accused Arrested in Varanasi",
    slug: "police-arrest-man-accused-sexual-assault-mentally-ill-woman-varanasi",
    category: "Varanasi, Crime",
    tags: "Varanasi, sexual assault, arrest",
    language: "en",
  },
  {
    title: "Mirzamurad Police Arrest Mother in Stepdaughter Assault Case",
    slug: "mirzamurad-mother-arrested-stepdaughter-sexual-assault-case",
    category: "Varanasi, Crime",
    tags: "Varanasi, POCSO, sexual assault, minor",
    language: "en",
  },
  {
    title: "Sensation in Varanasi: Brother and Sister Found Dead in Parade Kothi Hotel",
    slug: "sensation-in-varanasi-brother-and-sister-found-dea-v42zbh",
    category: "Varanasi",
    tags: "Varanasi, Kashi, Banaras, crime news, Sigra, Parade Kothi",
    language: "en",
  },
  {
    title: "Varanasi hotel suicide: two guests found dead",
    slug: "varanasi-hotel-suicide-two-found-dead",
    category: "Varanasi",
    language: "en",
  },
  {
    title: "Grandfather and Toddler Killed by Trains Near Mirzamurad Tracks",
    slug: "mirzamurad-lachhapur-train-deaths-nazar-29-sep",
    category: "Varanasi",
    tags: "Varanasi, toddler, railway accident",
    language: "en",
  },
  {
    title: "Lanka Police, NDRF Search Ganga After Teen Drowns at Ravidas Ghat",
    slug: "ravidas-ghat-shivam-biswas-drowning-search-26-sep",
    category: "Varanasi",
    tags: "Varanasi, teen, drowning",
    language: "en",
  },
  {
    title: "Terror attack foiled near Varanasi station",
    slug: "terror-attack-foiled-varanasi-station",
    category: "Varanasi",
    tags: "Varanasi, terror",
    language: "en",
  },
  {
    title: "Communal clash after Friday prayers in old city",
    slug: "communal-clash-old-city",
    category: "Varanasi",
    tags: "Varanasi, communal violence",
    language: "en",
  },
  {
    title: "वाराणसी में नाबालिग लापता",
    slug: "varanasi-minor-missing",
    category: "Varanasi",
    language: "hi",
  },
  {
    title: "वाराणसी होटल में भाई-बहन की आत्महत्या",
    slug: "varanasi-hotel-suicide",
    category: "Varanasi",
    language: "hi",
  },
  {
    title: "Gurugram assembly election dates announced",
    slug: "gurugram-assembly-election-dates",
    category: "India, Gurugram, Politics",
    tags: "Gurugram, election, BJP, Congress",
    language: "en",
  },
];
for (const story of excludedStories) {
  assert.equal(appCtaForStory(story), null, story.slug);
  assert.equal(appCtaForStory(story, "article_mid"), null, `${story.slug} mid`);
}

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

const varanasiJob = appCtaForStory({
  title: "BHU teaching posts: walk-in interview on 28 December",
  slug: "bhu-teaching-posts-walk-in-interview-dec28",
  category: "Varanasi",
  tags: "BHU, jobs, recruitment",
  language: "en",
});
assert.ok(varanasiJob);
assert.ok(varanasiJob.jobsHref?.includes("tab=jobs"));
assert.ok(varanasiJob.jobsHref?.includes("utm_content=local_jobs"));
assert.equal(varanasiJob.jobsLabel, "Open Local Jobs");
assert.ok(varanasiJob.text.includes("local jobs"));
assert.equal(varanasi?.jobsHref, undefined);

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
