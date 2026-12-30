import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import nextConfig from "../next.config.mjs";
import {
  DUPLICATE_ARTICLE_CANONICALS,
  MERGED_ARTICLE_REDIRECTS,
  duplicateCanonicalSlug,
  isDuplicateArticleCopy,
  isRepeatPost,
} from "./duplicateArticles";
import { excludedListingSlugs } from "./listingExclusions";

{
  assert.equal(Object.keys(DUPLICATE_ARTICLE_CANONICALS).length, 9);
  for (const [copy, main] of Object.entries(DUPLICATE_ARTICLE_CANONICALS)) {
    assert.notEqual(copy, main);
    assert.equal(isDuplicateArticleCopy(copy), true);
    assert.equal(isDuplicateArticleCopy(main), false);
    assert.equal(duplicateCanonicalSlug(copy), main);
    assert.equal(duplicateCanonicalSlug(main), main);
    // A main copy must never itself be marked as a copy.
    assert.equal(DUPLICATE_ARTICLE_CANONICALS[main], undefined);
  }
  assert.equal(
    duplicateCanonicalSlug("jiofiber-prepaid-ott-999-1499-8499-2"),
    "jiofiber-prepaid-ott-999-1499-8499"
  );
  assert.equal(duplicateCanonicalSlug("some-other-story"), "some-other-story");
  assert.equal(isDuplicateArticleCopy("toString"), false);
}

{
  assert.equal(Object.keys(MERGED_ARTICLE_REDIRECTS).length, 71);
  for (const [copy, main] of Object.entries(MERGED_ARTICLE_REDIRECTS)) {
    assert.notEqual(copy, main);
    assert.equal(isDuplicateArticleCopy(copy), true);
    assert.equal(isDuplicateArticleCopy(main), false);
    assert.equal(duplicateCanonicalSlug(copy), main);
    assert.equal(duplicateCanonicalSlug(main), main);
    assert.equal(MERGED_ARTICLE_REDIRECTS[main], undefined);
  }
  assert.equal(
    duplicateCanonicalSlug("ipad-a16-price-list-49900-to-103900"),
    "ipad-a16-49900-103900"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "varanasi-ganga-mahotsav-artist-programme-nov18-2026"
    ),
    "varanasi-ganga-mahotsav-artists-namo-ghat-nov18-2026"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "varanasi-svanidhi-vendor-welfare-award-nov20-2026"
    ),
    "varanasi-vendor-welfare-award-scheme-linkages-nov20-2026"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "varanasi-kashi-security-land-lease-approved-nov18-2026"
    ),
    "varanasi-dham-security-land-lease-nov18-2026"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "gurugram-public-places-smoking-signboards-november23"
    ),
    "gurugram-smoking-ban-parks-markets-signs-november-23"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "gurugram-local-government-water-revenue-meet-november-23"
    ),
    "gurugram-local-body-water-grants-upkeep-conference-nov23"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "gurugram-panchayat-assets-caretakers-conference-nov23"
    ),
    "gurugram-local-body-water-grants-upkeep-conference-nov23"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "varanasi-ignca-accounts-post-karaundi-nov23-2026"
    ),
    "varanasi-ignca-accounts-post-dec8-notice-nov23-2026"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "apeda-varanasi-meeting-farrukhabad-qatar-nov20-2026"
    ),
    "varanasi-apeda-export-meeting-support-nov24-2026"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "gurugram-ten-debris-sites-500-acre-search-november-24"
    ),
    "gurugram-ten-waste-sites-network-review-november-24"
  );
  assert.equal(
    duplicateCanonicalSlug("varanasi-dengue-176-cases-nov26-2026"),
    "varanasi-dengue-176-cases-urban-rural-nov26-2026"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "varanasi-sangamam-first-207-delegates-depart-nov26-2026"
    ),
    "varanasi-sangamam-first-207-delegates-train-nov26-2026"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "varanasi-nov28-cantt-bhu-traffic-restrictions-2026"
    ),
    "varanasi-nov28-traffic-bus-diversions-bhu-timings-2026"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "gurugram-university-event-agencies-december-3-bid-november-26"
    ),
    "gurugram-university-event-contract-bids-december-3-nov26"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "gurugram-smartworks-creditor-hearing-february23-notice-nov28"
    ),
    "gurugram-smartworks-385-crore-hearing-notice-nov28"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "gurugram-housing-society-energy-award-deadline-december-23"
    ),
    "gurugram-housing-societies-energy-awards-december23-nov27"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "gurugram-parking-176421-challans-police-update-november-27"
    ),
    "gurugram-parking-challans-45-day-review-november-27"
  );
  assert.equal(
    duplicateCanonicalSlug(
      "varanasi-ayurveda-spark-awareness-closed-deadline-nov29-2026"
    ),
    "varanasi-spark-reminder-nov16-cutoff-nov29-2026"
  );
  assert.equal(
    duplicateCanonicalSlug("varanasi-biennale-public-opening-nov28-2026"),
    "varanasi-biennale-exhibitions-open-bharat-kala-nov27-2026"
  );
  assert.equal(
    duplicateCanonicalSlug("varanasi-sangamam-150-pupils-namo-ghat-nov30-2026"),
    "varanasi-namo-ghat-150-students-reading-nov30-2026"
  );
  assert.equal(
    duplicateCanonicalSlug("varanasi-ravidas-yatra-departs-khuralgarh-nov30-2026"),
    "varanasi-ravidas-yatra-seer-govardhanpur-nov30-2026"
  );
  assert.equal(
    duplicateCanonicalSlug("varanasi-dec1-two-memu-cancelled-express-diversions-2026"),
    "varanasi-padav-road-bridge-two-memus-dec1-2026"
  );
  assert.equal(
    duplicateCanonicalSlug("varanasi-padav-ramnagar-closure-dec1-memu-changes-2026"),
    "varanasi-padav-road-bridge-two-memus-dec1-2026"
  );
  assert.equal(
    duplicateCanonicalSlug("varanasi-council-revised-budget-lane-drainage-nov30-2026"),
    "varanasi-council-revised-budget-2890-crore-nov30-2026"
  );
  assert.equal(
    duplicateCanonicalSlug("varanasi-namo-hanuman-ghat-350-bachche-dec3-2026-hi"),
    "varanasi-hanuman-namo-ghat-lekhak-350-vidyarthi-dec3-2026"
  );
  assert.equal(
    isDuplicateArticleCopy("varanasi-namo-hanuman-ghat-350-bachche-dec3-2026-hi"),
    true
  );
  assert.equal(
    isDuplicateArticleCopy("varanasi-hanuman-namo-ghat-lekhak-350-vidyarthi-dec3-2026"),
    false
  );
  assert.equal(
    duplicateCanonicalSlug("varanasi-manikarnika-ngt-inspection-order-dec1-2026"),
    "varanasi-manikarnika-ghat-ngt-inspection-dec1-2026"
  );
  assert.equal(
    isDuplicateArticleCopy("varanasi-manikarnika-ngt-inspection-order-dec1-2026"),
    true
  );
  assert.equal(
    isDuplicateArticleCopy("varanasi-manikarnika-ghat-ngt-inspection-dec1-2026"),
    false
  );
  assert.equal(
    isDuplicateArticleCopy("varanasi-namo-ghat-350-pupils-dec3-workshops-2026"),
    false
  );
  assert.equal(
    isDuplicateArticleCopy("varanasi-hanuman-ghat-bhu-books-session-dec3-2026"),
    false
  );
  assert.equal(
    isDuplicateArticleCopy("varanasi-manikarnika-ghat-nirman-janch-dec3-2026"),
    false
  );
  assert.equal(
    duplicateCanonicalSlug(
      "indiaai-catch-2-cancer-ai-grants-eligibility-deadline"
    ),
    "catch-2-cancer-care-startup-pilot-grants-december-2026"
  );
  assert.equal(
    isDuplicateArticleCopy(
      "indiaai-catch-2-cancer-ai-grants-eligibility-deadline"
    ),
    true
  );
  assert.equal(
    isDuplicateArticleCopy(
      "catch-2-cancer-care-startup-pilot-grants-december-2026"
    ),
    false
  );
  assert.equal(
    duplicateCanonicalSlug(
      "varanasi-sunder-bagiya-cancer-trial-posts-dec11-2026"
    ),
    "varanasi-sunder-bagiya-eight-hospital-jobs-dec4-2026"
  );
  assert.equal(
    isDuplicateArticleCopy(
      "varanasi-sunder-bagiya-cancer-trial-posts-dec11-2026"
    ),
    true
  );
  assert.equal(
    isDuplicateArticleCopy(
      "varanasi-sunder-bagiya-eight-hospital-jobs-dec4-2026"
    ),
    false
  );
  assert.equal(
    duplicateCanonicalSlug(
      "varanasi-sunder-bagiya-hospital-three-roles-dec4-2026"
    ),
    "varanasi-sunder-bagiya-eight-hospital-jobs-dec4-2026"
  );
  assert.equal(
    isDuplicateArticleCopy(
      "varanasi-sunder-bagiya-hospital-three-roles-dec4-2026"
    ),
    true
  );
  assert.equal(
    duplicateCanonicalSlug(
      "varanasi-lahartara-sunder-bagiya-jobs-dec11-2026"
    ),
    "varanasi-sunder-bagiya-eight-hospital-jobs-dec4-2026"
  );
  assert.equal(
    isDuplicateArticleCopy("varanasi-lahartara-sunder-bagiya-jobs-dec11-2026"),
    true
  );
  const imagingCopy = "varanasi-sunder-bagiya-imaging-fellows-dec4-2026";
  const imagingKeeper = "varanasi-sunder-bagiya-imaging-fellowships-dec4-2026";
  assert.equal(imagingCopy.startsWith(imagingKeeper), false);
  assert.equal(imagingKeeper.startsWith(imagingCopy), false);
  assert.equal(duplicateCanonicalSlug(imagingCopy), imagingKeeper);
  assert.equal(duplicateCanonicalSlug(imagingKeeper), imagingKeeper);
  assert.equal(isDuplicateArticleCopy(imagingCopy), true);
  assert.equal(isDuplicateArticleCopy(imagingKeeper), false);
  const farmKeeper = "varanasi-lanka-bhu-farmers-soil-crop-session-dec5-2026";
  const farmCopies = [
    "varanasi-hanuman-ghat-bhu-farm-session-dec5-2026",
    "varanasi-lanka-bhu-farm-exchange-dec5-2026",
    "varanasi-lanka-namo-hanuman-ghat-farm-visit-dec5-2026",
  ];
  assert.equal(farmCopies.length, 3);
  for (const copy of farmCopies) {
    assert.equal(duplicateCanonicalSlug(copy), farmKeeper);
    assert.equal(isDuplicateArticleCopy(copy), true);
    assert.equal(MERGED_ARTICLE_REDIRECTS[copy], farmKeeper);
  }
  assert.equal(duplicateCanonicalSlug(farmKeeper), farmKeeper);
  assert.equal(isDuplicateArticleCopy(farmKeeper), false);
  assert.equal(MERGED_ARTICLE_REDIRECTS[farmKeeper], undefined);
  const sangamamCopy = "varanasi-sangamam-52-teachers-school-update-dec2-2026";
  const sangamamKeeper = "varanasi-sangamam-52-teachers-three-cities-dec2-2026";
  assert.equal(duplicateCanonicalSlug(sangamamCopy), sangamamKeeper);
  assert.equal(duplicateCanonicalSlug(sangamamKeeper), sangamamKeeper);
  assert.equal(isDuplicateArticleCopy(sangamamCopy), true);
  assert.equal(isDuplicateArticleCopy(sangamamKeeper), false);
  assert.equal(MERGED_ARTICLE_REDIRECTS[sangamamCopy], sangamamKeeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[sangamamKeeper], undefined);
  const mcgKeeper = "gurugram-mcg-joint-commissioner-postings-december6";
  const mcgCopies = [
    "gurugram-gmda-commissioner-mcg-transfer-order-december6",
    "gurugram-mcg-joint-commissioners-behera-division-december6",
  ];
  assert.equal(mcgCopies.length, 2);
  for (const copy of mcgCopies) {
    assert.equal(duplicateCanonicalSlug(copy), mcgKeeper);
    assert.equal(isDuplicateArticleCopy(copy), true);
    assert.equal(MERGED_ARTICLE_REDIRECTS[copy], mcgKeeper);
  }
  assert.equal(duplicateCanonicalSlug(mcgKeeper), mcgKeeper);
  assert.equal(isDuplicateArticleCopy(mcgKeeper), false);
  assert.equal(MERGED_ARTICLE_REDIRECTS[mcgKeeper], undefined);
  const registryCopy = "gurugram-three-tehsils-land-registry-probe-december4";
  const registryKeeper = "gurugram-land-registry-acb-three-tehsils-december4";
  assert.equal(duplicateCanonicalSlug(registryCopy), registryKeeper);
  assert.equal(duplicateCanonicalSlug(registryKeeper), registryKeeper);
  assert.equal(isDuplicateArticleCopy(registryCopy), true);
  assert.equal(isDuplicateArticleCopy(registryKeeper), false);
  assert.equal(MERGED_ARTICLE_REDIRECTS[registryCopy], registryKeeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[registryKeeper], undefined);
  const excluded = new Set(excludedListingSlugs());
  for (const copy of [sangamamCopy, ...mcgCopies, registryCopy]) {
    assert.equal(excluded.has(copy), true, copy);
  }
  for (const keeper of [sangamamKeeper, mcgKeeper, registryKeeper]) {
    assert.equal(excluded.has(keeper), false, keeper);
  }
}

{
  const sitemap = readFileSync(
    new URL("../pages/sitemap.xml.ts", import.meta.url),
    "utf8"
  );
  const newsSitemap = readFileSync(
    new URL("../pages/news-sitemap.xml.ts", import.meta.url),
    "utf8"
  );
  assert.match(sitemap, /isDuplicateArticleCopy\(article\.slug\)/);
  assert.match(newsSitemap, /isDuplicateArticleCopy\(article\.slug\)/);
}

{
  const body = "<p>" + "JioFiber prepaid plans now bundle OTT apps. ".repeat(10) + "</p>";
  assert.equal(
    isRepeatPost({ title: "JioFiber prepaid OTT plans" }, { title: "  jiofiber prepaid OTT plans " }),
    true
  );
  assert.equal(
    isRepeatPost({ title: "New title", content: body }, { title: "Old title", content: body.replace(/<p>/, "<p> ") }),
    true
  );
  assert.equal(
    isRepeatPost({ title: "A story", content: "short" }, { title: "Other", content: "short" }),
    false
  );
  assert.equal(
    isRepeatPost({ title: "Story one", content: body }, { title: "Story two", content: body + " New line added." }),
    false
  );
}

{
  const { scoreSameEvent, duplicateCanonicalSlug, isDuplicateArticleCopy } = require("./duplicateArticles");
  const base = "The Union Cabinet approved six AMRUT water supply and sewerage projects for Varanasi worth crores, covering new pipelines, treatment plants and house connections across city wards. ";
  const a = { title: "Varanasi gets six water and sewerage projects under AMRUT", content: base + "Work starts next month." };
  const b = { title: "Cabinet clears six water, sewerage projects for Varanasi", content: "Six projects for water supply and sewerage in Varanasi were approved by the Union Cabinet, with treatment plants, pipelines and house connections planned across wards. Officials gave a timeline." };
  const c = { title: "Six water and sewerage projects approved for Varanasi", content: base };
  assert.equal(scoreSameEvent(b, a).sameEvent, true);
  assert.equal(scoreSameEvent(c, a).sameEvent, true);
  const followUp = { title: "Varanasi sewerage work begins in Sigra ward after cabinet nod", content: "Contractors dug the first trench in Sigra on Thursday. Residents said traffic was diverted near the market and the ward councillor asked for night shifts. The municipal engineer said the first phase would take four months." };
  assert.equal(scoreSameEvent(followUp, a).sameEvent, false);
  const other = { title: "Delhi Varanasi Vande Bharat sleeper timetable released", content: "Railways released the timetable of the sleeper train between Delhi and Varanasi with stops and timings." };
  assert.equal(scoreSameEvent(other, a).sameEvent, false);
  assert.equal(duplicateCanonicalSlug("varanasi-six-water-sewerage-projects-cabinet-oct27-2026"), "varanasi-water-sewerage-six-amrut-projects-oct27-2026");
  assert.equal(duplicateCanonicalSlug("varanasi-delhi-vande-bharat-sleeper-timetable-oct27-2026"), "varanasi-delhi-sleeper-timetable-oct27-2026");
  assert.equal(isDuplicateArticleCopy("varanasi-water-sewerage-six-amrut-projects-oct27-2026"), false);
  const { wantsSameEventOverride } = require("./findSameEventArticle");
  assert.equal(wantsSameEventOverride({ allowSameEvent: true }), true);
  assert.equal(wantsSameEventOverride({ allow_same_event: "true" }), true);
  assert.equal(wantsSameEventOverride({}), false);
}

const loadRedirects = nextConfig.redirects;
assert.ok(loadRedirects);
loadRedirects()
  .then((redirects) => {
    for (const [copy, main] of Object.entries(MERGED_ARTICLE_REDIRECTS)) {
      const rule = redirects.find((item) => item.source === `/articles/${copy}`);
      assert.ok(rule, copy);
      assert.equal(rule.destination, `/articles/${main}`);
      assert.equal(rule.permanent, true);
      assert.equal(
        redirects.some((item) => item.source === `/articles/${main}`),
        false,
        main
      );
    }
    const imagingCopy = "/articles/varanasi-sunder-bagiya-imaging-fellows-dec4-2026";
    const imagingKeeper =
      "/articles/varanasi-sunder-bagiya-imaging-fellowships-dec4-2026";
    const imagingRules = redirects.filter((item) =>
      String(item.source).includes("varanasi-sunder-bagiya-imaging-fellow")
    );
    assert.equal(imagingRules.length, 1);
    assert.equal(imagingRules[0].source, imagingCopy);
    assert.equal(imagingRules[0].destination, imagingKeeper);
    assert.equal(imagingRules[0].permanent, true);
    const farmKeeperPath =
      "/articles/varanasi-lanka-bhu-farmers-soil-crop-session-dec5-2026";
    const farmCopyPaths = [
      "/articles/varanasi-hanuman-ghat-bhu-farm-session-dec5-2026",
      "/articles/varanasi-lanka-bhu-farm-exchange-dec5-2026",
      "/articles/varanasi-lanka-namo-hanuman-ghat-farm-visit-dec5-2026",
    ];
    const farmRules = redirects.filter((item) =>
      farmCopyPaths.includes(item.source)
    );
    assert.equal(farmRules.length, 3);
    for (const rule of farmRules) {
      assert.equal(rule.destination, farmKeeperPath);
      assert.equal(rule.permanent, true);
    }
    assert.equal(
      redirects.some((item) => item.source === farmKeeperPath),
      false
    );
    const sangamamCopy =
      "/articles/varanasi-sangamam-52-teachers-school-update-dec2-2026";
    const sangamamKeeper =
      "/articles/varanasi-sangamam-52-teachers-three-cities-dec2-2026";
    const sangamamRule = redirects.find((item) => item.source === sangamamCopy);
    assert.ok(sangamamRule);
    assert.equal(sangamamRule.destination, sangamamKeeper);
    assert.equal(sangamamRule.permanent, true);
    assert.equal(
      redirects.some((item) => item.source === sangamamKeeper),
      false
    );
    const mcgKeeperPath =
      "/articles/gurugram-mcg-joint-commissioner-postings-december6";
    const mcgCopyPaths = [
      "/articles/gurugram-gmda-commissioner-mcg-transfer-order-december6",
      "/articles/gurugram-mcg-joint-commissioners-behera-division-december6",
    ];
    const mcgRules = redirects.filter((item) =>
      mcgCopyPaths.includes(item.source)
    );
    assert.equal(mcgRules.length, 2);
    for (const rule of mcgRules) {
      assert.equal(rule.destination, mcgKeeperPath);
      assert.equal(rule.permanent, true);
    }
    assert.equal(
      redirects.some((item) => item.source === mcgKeeperPath),
      false
    );
    const registryCopy =
      "/articles/gurugram-three-tehsils-land-registry-probe-december4";
    const registryKeeper =
      "/articles/gurugram-land-registry-acb-three-tehsils-december4";
    const registryRule = redirects.find((item) => item.source === registryCopy);
    assert.ok(registryRule);
    assert.equal(registryRule.destination, registryKeeper);
    assert.equal(registryRule.permanent, true);
    assert.equal(
      redirects.some((item) => item.source === registryKeeper),
      false
    );
    console.log("duplicateArticles.test.ts ok");
  })
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });

// 8 Dec 2026 same-event merges.
{
  const pairs: [string, string][] = [
    ["varanasi-karaundi-rojgar-mela-documents-dec15-16-2026", "varanasi-karaundi-job-fair-registration-dec15-2026"],
    ["gurugram-workplace-awards-december18-notice-december7", "gurugram-workplace-award-december18-confirmation-dec7"],
    ["gurugram-fortis-six-hospitals-gleneagles-deal-december7", "gurugram-fortis-gleneagles-vote-december8-notice-dec7"],
  ];
  for (const [copy, keeper] of pairs) {
    assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
    assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
    assert.equal(isDuplicateArticleCopy(copy), true);
    assert.equal(isDuplicateArticleCopy(keeper), false);
    assert.equal(duplicateCanonicalSlug(copy), keeper);
  }
}

// 9 Dec 2026 same-event merge.
{
  const pairs: [string, string][] = [
    [
      "gurugram-cbse-affiliation-meeting-register-december15",
      "cbse-open-house-affiliation-meeting-registration",
    ],
  ];
  for (const [copy, keeper] of pairs) {
    assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
    assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
    assert.equal(isDuplicateArticleCopy(copy), true);
    assert.equal(isDuplicateArticleCopy(keeper), false);
    assert.equal(duplicateCanonicalSlug(copy), keeper);
  }
}

// 10 Dec 2026 same-event merges.
{
  const pairs: [string, string][] = [
    [
      "gurugram-gita-video-contest-december14-deadline-dec9",
      "gurugram-gita-video-entry-deadline-december14-festival",
    ],
    [
      "varanasi-ramnagar-homes-skills-job-letters-dec8-2026",
      "varanasi-ramnagar-aftercare-four-appointments-dec8-2026",
    ],
    [
      "varanasi-shahanshahpur-iivr-seed-training-dec11-2026",
      "varanasi-jakkhini-iivr-seed-course-ten-dec9-2026",
    ],
  ];
  for (const [copy, keeper] of pairs) {
    assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
    assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
    assert.equal(isDuplicateArticleCopy(copy), true);
    assert.equal(isDuplicateArticleCopy(keeper), false);
    assert.equal(duplicateCanonicalSlug(copy), keeper);
  }
}

// 11 Dec 2026 same-event merges.
{
  const pairs: [string, string][] = [
    [
      "varanasi-lanka-iit-bhu-paving-tender-dec9-2026",
      "varanasi-lanka-iit-bhu-paving-bids-dec9-2026",
    ],
    [
      "varanasi-dec12-13-regional-fog-warning-dec10-2026",
      "varanasi-weekend-fog-warning-dec10-2026",
    ],
  ];
  for (const [copy, keeper] of pairs) {
    assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
    assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
    assert.equal(isDuplicateArticleCopy(copy), true);
    assert.equal(isDuplicateArticleCopy(keeper), false);
    assert.equal(duplicateCanonicalSlug(copy), keeper);
  }
}

// 12 Dec 2026 same-event merge.
{
  const copy = "varanasi-lanka-bhu-13878-degrees-dec10-2026";
  const keeper = "varanasi-lanka-bhu-joshi-chief-guest-dec10-2026";
  assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
  assert.equal(isDuplicateArticleCopy(copy), true);
  assert.equal(isDuplicateArticleCopy(keeper), false);
  assert.equal(duplicateCanonicalSlug(copy), keeper);
}

// 13 Dec 2026 same-event merges.
{
  const copy = "varanasi-vasundhara-colony-hospital-2031-dec12-2026";
  const keeper = "varanasi-vasundhara-hospital-first-phase-2031-dec12-2026";
  assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
  assert.equal(isDuplicateArticleCopy(copy), true);
  assert.equal(isDuplicateArticleCopy(keeper), false);
  assert.equal(duplicateCanonicalSlug(copy), keeper);
}
{
  const copy = "varanasi-paras-health-500-bed-hospital-2031-vasundhara-colony";
  const keeper = "varanasi-vasundhara-hospital-first-phase-2031-dec12-2026";
  assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
  assert.equal(isDuplicateArticleCopy(copy), true);
  assert.equal(isDuplicateArticleCopy(keeper), false);
  assert.equal(duplicateCanonicalSlug(copy), keeper);
}
{
  const copy = "frido-250-crore-claypond-orbimed-consumer-health";
  const keeper = "frido-250-crore-claypond-orbimed-comfort-stores";
  assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
  assert.equal(isDuplicateArticleCopy(copy), true);
  assert.equal(isDuplicateArticleCopy(keeper), false);
  assert.equal(duplicateCanonicalSlug(copy), keeper);
}
{
  const copy = "bhashini-maharashtra-mahavistaar-15000-voice-calls";
  const keeper = "mahavistaar-bhashini-voice-ai-15000-farmer-calls";
  assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
  assert.equal(isDuplicateArticleCopy(copy), true);
  assert.equal(isDuplicateArticleCopy(keeper), false);
  assert.equal(duplicateCanonicalSlug(copy), keeper);
}

// 14 Dec 2026 same-event merge.
{
  const copy = "iit-kanpur-drone-hub-500-crore-military-technology";
  const keeper = "iit-kanpur-drone-hub-500-crore-startup-research";
  assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
  assert.equal(isDuplicateArticleCopy(copy), true);
  assert.equal(isDuplicateArticleCopy(keeper), false);
  assert.equal(duplicateCanonicalSlug(copy), keeper);
}

// 16 Dec 2026 same-event merge.
{
  const copy = "varanasi-lanka-bhu-teacher-arrest-dec15-2026";
  const keeper = "varanasi-lanka-bhu-teacher-suspended-dec15-2026";
  assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
  assert.equal(isDuplicateArticleCopy(copy), true);
  assert.equal(isDuplicateArticleCopy(keeper), false);
  assert.equal(duplicateCanonicalSlug(copy), keeper);
}

// 17 Dec 2026 same-event merges.
for (const [copy, keeper] of [
  ["varanasi-uptet-revised-result-2287-dec14-2026", "uptet-revised-result-qualified-candidates"],
  ["varanasi-circuit-house-road-repairs-dec15-2026", "varanasi-cantt-shelter-road-review-dec15-2026"],
]) {
  assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
  assert.equal(isDuplicateArticleCopy(copy), true);
  assert.equal(isDuplicateArticleCopy(keeper), false);
  assert.equal(duplicateCanonicalSlug(copy), keeper);
}

// 30 Dec 2026 same-event merges.
for (const [copy, keeper] of [
  ["varanasi-acc-admit-cards-noon-exam-jan4-2027", "acc-cee-2027-january-4-exam-noon-admit-card"],
  ["gurugram-water-shutdown-december30-end-times-conflict", "gurugram-water-shutdown-dec31-10am-update-dec29"],
]) {
  assert.equal(MERGED_ARTICLE_REDIRECTS[copy], keeper);
  assert.equal(MERGED_ARTICLE_REDIRECTS[keeper], undefined);
  assert.equal(isDuplicateArticleCopy(copy), true);
  assert.equal(isDuplicateArticleCopy(keeper), false);
  assert.equal(duplicateCanonicalSlug(copy), keeper);
}
