/**
 * Articles that were published twice, once at the base slug and again with a
 * "-2" suffix. Both copies stay live (nothing is deleted or redirected). The
 * copy listed as the key points its rel=canonical at the main copy and is left
 * out of every sitemap.
 *
 * To swap which copy is main for a pair, flip the key and value here.
 * Choice recorded 29 Oct 2026: no per URL Search Console or AdSense data on
 * file for any of these pairs, so the original (first published) copy is main.
 */
export const DUPLICATE_ARTICLE_CANONICALS: Record<string, string> = {
  "jiofiber-prepaid-ott-999-1499-8499-2": "jiofiber-prepaid-ott-999-1499-8499",
  "gst-council-57th-meeting-small-traders-online-sellers-late-fee-explain-2":
    "gst-council-57th-meeting-small-traders-online-sellers-late-fee-explain",
  "varanasi-pradeep-nathani-hmi-course-mount-renok-climb-2":
    "varanasi-pradeep-nathani-hmi-course-mount-renok-climb",
  "hardattpur-missing-approach-road-village-basic-services-varanasi-2":
    "hardattpur-missing-approach-road-village-basic-services-varanasi",
  "three-injured-scorpio-overturns-cholapur-motorcycle-collision-varanasi-2":
    "three-injured-scorpio-overturns-cholapur-motorcycle-collision-varanasi",
  "dalmandi-road-widening-project-nears-completion-in-varanasi-2":
    "dalmandi-road-widening-project-nears-completion-in-varanasi",
  // Same-event rewrites from the Varanasi desk (found 30 Oct 2026). No per URL
  // Search Console or AdSense data on file, so the first published story is main.
  "varanasi-six-water-sewerage-projects-cabinet-oct27-2026":
    "varanasi-water-sewerage-six-amrut-projects-oct27-2026",
  "varanasi-six-water-sewerage-projects-approved-october-27-2026":
    "varanasi-water-sewerage-six-amrut-projects-oct27-2026",
  "varanasi-delhi-vande-bharat-sleeper-timetable-oct27-2026":
    "varanasi-delhi-sleeper-timetable-oct27-2026",
};

/**
 * Articles merged on 19 Nov 2026 after the thin-content audit. The key is the
 * retired URL, the value is the surviving guide. The retired articles are not
 * deleted; next.config.mjs issues a permanent 301 to the surviving URL, and
 * these keys stay out of every sitemap.
 */
export const MERGED_ARTICLE_REDIRECTS: Record<string, string> = {
  "varanasi-census-self-enumeration-launch-id-nov16-2026":
    "varanasi-census-self-enumeration-launch-nov16-2026",
  "gurugram-mcg-9am-cleaning-january-road-target-november-16":
    "gurugram-road-cleaning-january-15-weekly-inspections-nov16",
  "xiaomi-18-pro-oppo-reno17-specs-india-launch-status":
    "xiaomi-18-pro-global-launch-uk-prices-specs",
  "backpack-clearing-cftc-registration-exchange-pending":
    "backpack-cftc-exchange-designation-november-2026",
  "ipad-a16-price-list-49900-to-103900": "ipad-a16-49900-103900",
  "redmi-a7-pro-64gb-2tb": "redmi-a7-pro-5g-4-6",
  "nokia-210-4g-24": "nokia-210-4g-ai-180-days-2999",
  "nokia-110-4g-177": "nokia-110-4g-2599",
  "nokia-106-4g-contacts-mobile-home-number-field":
    "nokia-106-4g-hmd-101-4g-2599-2199",
  "ipad-pro-m5-139900-163900": "ipad-pro-m5-2500-8900",
  "skoda-octavia-rs-park-assist": "skoda-octavia-rs-price-5669000",
  // 20 Nov 2026 Varanasi desk same-event merges
  "varanasi-ganga-mahotsav-artist-programme-nov18-2026":
    "varanasi-ganga-mahotsav-artists-namo-ghat-nov18-2026",
  "varanasi-central-forces-land-lease-419-acres-nov19-2026":
    "varanasi-dham-security-land-lease-nov18-2026",
  // 22 Nov 2026 Varanasi desk same-event merges
  "varanasi-svanidhi-vendor-welfare-award-nov20-2026":
    "varanasi-vendor-welfare-award-scheme-linkages-nov20-2026",
  "varanasi-kashi-security-land-lease-approved-nov18-2026":
    "varanasi-dham-security-land-lease-nov18-2026",
  // 24 Nov 2026 Gurugram desk same-event merges
  "gurugram-public-places-smoking-signboards-november23":
    "gurugram-smoking-ban-parks-markets-signs-november-23",
  "gurugram-local-government-water-revenue-meet-november-23":
    "gurugram-local-body-water-grants-upkeep-conference-nov23",
  "gurugram-panchayat-assets-caretakers-conference-nov23":
    "gurugram-local-body-water-grants-upkeep-conference-nov23",
  // 25 Nov 2026 Varanasi and Gurugram desk same-event merges
  "varanasi-ignca-accounts-post-karaundi-nov23-2026":
    "varanasi-ignca-accounts-post-dec8-notice-nov23-2026",
  "apeda-varanasi-meeting-farrukhabad-qatar-nov20-2026":
    "varanasi-apeda-export-meeting-support-nov24-2026",
  "gurugram-ten-debris-sites-500-acre-search-november-24":
    "gurugram-ten-waste-sites-network-review-november-24",
  // 27 Nov 2026 Varanasi and Gurugram desk same-event merges
  "varanasi-dengue-176-cases-nov26-2026":
    "varanasi-dengue-176-cases-urban-rural-nov26-2026",
  "varanasi-sangamam-first-207-delegates-depart-nov26-2026":
    "varanasi-sangamam-first-207-delegates-train-nov26-2026",
  "varanasi-nov28-cantt-bhu-traffic-restrictions-2026":
    "varanasi-nov28-traffic-bus-diversions-bhu-timings-2026",
  "gurugram-university-event-agencies-december-3-bid-november-26":
    "gurugram-university-event-contract-bids-december-3-nov26",
  // 29 Nov 2026 Gurugram and Varanasi desk same-event merges
  "gurugram-smartworks-creditor-hearing-february23-notice-nov28":
    "gurugram-smartworks-385-crore-hearing-notice-nov28",
  "gurugram-housing-society-energy-award-deadline-december-23":
    "gurugram-housing-societies-energy-awards-december23-nov27",
  "gurugram-parking-176421-challans-police-update-november-27":
    "gurugram-parking-challans-45-day-review-november-27",
  "varanasi-ayurveda-spark-awareness-closed-deadline-nov29-2026":
    "varanasi-spark-reminder-nov16-cutoff-nov29-2026",
  "varanasi-biennale-public-opening-nov28-2026":
    "varanasi-biennale-exhibitions-open-bharat-kala-nov27-2026",
  "varanasi-sangamam-150-pupils-namo-ghat-nov30-2026":
    "varanasi-namo-ghat-150-students-reading-nov30-2026",
  "varanasi-ravidas-yatra-departs-khuralgarh-nov30-2026":
    "varanasi-ravidas-yatra-seer-govardhanpur-nov30-2026",
  "varanasi-dec1-two-memu-cancelled-express-diversions-2026":
    "varanasi-padav-road-bridge-two-memus-dec1-2026",
  "varanasi-padav-ramnagar-closure-dec1-memu-changes-2026":
    "varanasi-padav-road-bridge-two-memus-dec1-2026",
  "varanasi-council-revised-budget-lane-drainage-nov30-2026":
    "varanasi-council-revised-budget-2890-crore-nov30-2026",
  // 4 Dec 2026 Varanasi desk same-event merges. Earlier story kept, facts folded into the keeper in the CMS.
  "varanasi-namo-hanuman-ghat-350-bachche-dec3-2026-hi":
    "varanasi-hanuman-namo-ghat-lekhak-350-vidyarthi-dec3-2026",
  "varanasi-manikarnika-ngt-inspection-order-dec1-2026":
    "varanasi-manikarnika-ghat-ngt-inspection-dec1-2026",
  // 5 Dec 2026 same-event merges. Keeper kept, facts folded into the keeper in the CMS.
  "indiaai-catch-2-cancer-ai-grants-eligibility-deadline":
    "catch-2-cancer-care-startup-pilot-grants-december-2026",
  "varanasi-sunder-bagiya-cancer-trial-posts-dec11-2026":
    "varanasi-sunder-bagiya-eight-hospital-jobs-dec4-2026",
  "varanasi-sunder-bagiya-hospital-three-roles-dec4-2026":
    "varanasi-sunder-bagiya-eight-hospital-jobs-dec4-2026",
  "varanasi-lahartara-sunder-bagiya-jobs-dec11-2026":
    "varanasi-sunder-bagiya-eight-hospital-jobs-dec4-2026",
  "varanasi-sunder-bagiya-imaging-fellows-dec4-2026":
    "varanasi-sunder-bagiya-imaging-fellowships-dec4-2026",
  // 6 Dec 2026 Varanasi desk same-event merges. Keeper kept, facts folded into the keeper in the CMS.
  "varanasi-hanuman-ghat-bhu-farm-session-dec5-2026":
    "varanasi-lanka-bhu-farmers-soil-crop-session-dec5-2026",
  "varanasi-lanka-bhu-farm-exchange-dec5-2026":
    "varanasi-lanka-bhu-farmers-soil-crop-session-dec5-2026",
  "varanasi-lanka-namo-hanuman-ghat-farm-visit-dec5-2026":
    "varanasi-lanka-bhu-farmers-soil-crop-session-dec5-2026",
  // 7 Dec 2026 same-event merges. Keeper kept, facts folded into the keeper in the CMS.
  "varanasi-sangamam-52-teachers-school-update-dec2-2026":
    "varanasi-sangamam-52-teachers-three-cities-dec2-2026",
  "gurugram-gmda-commissioner-mcg-transfer-order-december6":
    "gurugram-mcg-joint-commissioner-postings-december6",
  "gurugram-mcg-joint-commissioners-behera-division-december6":
    "gurugram-mcg-joint-commissioner-postings-december6",
  "gurugram-three-tehsils-land-registry-probe-december4":
    "gurugram-land-registry-acb-three-tehsils-december4",
  // 8 Dec 2026 same-event merges. Keeper kept, facts folded into the keeper in the CMS.
  "varanasi-karaundi-rojgar-mela-documents-dec15-16-2026":
    "varanasi-karaundi-job-fair-registration-dec15-2026",
  "gurugram-workplace-awards-december18-notice-december7":
    "gurugram-workplace-award-december18-confirmation-dec7",
  "gurugram-fortis-six-hospitals-gleneagles-deal-december7":
    "gurugram-fortis-gleneagles-vote-december8-notice-dec7",
  // 9 Dec 2026 same-event merge. Keeper kept (no unique facts in the copy).
  "gurugram-cbse-affiliation-meeting-register-december15":
    "cbse-open-house-affiliation-meeting-registration",
  // 10 Dec 2026 same-event merges. Keeper kept, facts folded into the keeper in the CMS.
  "gurugram-gita-video-contest-december14-deadline-dec9":
    "gurugram-gita-video-entry-deadline-december14-festival",
  "varanasi-ramnagar-homes-skills-job-letters-dec8-2026":
    "varanasi-ramnagar-aftercare-four-appointments-dec8-2026",
  "varanasi-shahanshahpur-iivr-seed-training-dec11-2026":
    "varanasi-jakkhini-iivr-seed-course-ten-dec9-2026",
  // 11 Dec 2026 same-event merges. Keeper kept, facts folded into the keeper in the CMS.
  "varanasi-lanka-iit-bhu-paving-tender-dec9-2026":
    "varanasi-lanka-iit-bhu-paving-bids-dec9-2026",
  "varanasi-dec12-13-regional-fog-warning-dec10-2026":
    "varanasi-weekend-fog-warning-dec10-2026",
  // 12 Dec 2026 same-event merge. Keeper kept, facts folded into the keeper in the CMS.
  "varanasi-lanka-bhu-13878-degrees-dec10-2026":
    "varanasi-lanka-bhu-joshi-chief-guest-dec10-2026",
  // 13 Dec 2026 same-event merges. Keepers kept, facts folded into the keepers in the CMS.
  "varanasi-vasundhara-colony-hospital-2031-dec12-2026":
    "varanasi-vasundhara-hospital-first-phase-2031-dec12-2026",
  "varanasi-paras-health-500-bed-hospital-2031-vasundhara-colony":
    "varanasi-vasundhara-hospital-first-phase-2031-dec12-2026",
  "frido-250-crore-claypond-orbimed-consumer-health":
    "frido-250-crore-claypond-orbimed-comfort-stores",
  "bhashini-maharashtra-mahavistaar-15000-voice-calls":
    "mahavistaar-bhashini-voice-ai-15000-farmer-calls",
  // 14 Dec 2026 same-event merge. The keeper already carries every fact in the copy.
  "iit-kanpur-drone-hub-500-crore-military-technology":
    "iit-kanpur-drone-hub-500-crore-startup-research",
  // 16 Dec 2026 same-event merge. Unique sourced facts from the copy were folded into the keeper.
  "varanasi-lanka-bhu-teacher-arrest-dec15-2026":
    "varanasi-lanka-bhu-teacher-suspended-dec15-2026",
  // 17 Dec 2026 same-event merges. Unique sourced facts from the copies were folded into the keepers.
  "varanasi-uptet-revised-result-2287-dec14-2026":
    "uptet-revised-result-qualified-candidates",
  "varanasi-circuit-house-road-repairs-dec15-2026":
    "varanasi-cantt-shelter-road-review-dec15-2026",
  // 25 Dec 2026 same-event merges. Keepers kept; retired URLs 308 to the surviving story.
  "varanasi-mgkvp-semester-fee-exam-deadlines-oct30-2026":
    "varanasi-maldahiya-mgkvp-exam-forms-dec16-2026",
  "varanasi-challan-lok-adalat-help-contacts-nov28-2026":
    "varanasi-national-lok-adalat-december-12-2026",
  // 30 Dec 2026 same-event merges. Keepers kept; retired URLs 308 to the surviving story.
  "varanasi-acc-admit-cards-noon-exam-jan4-2027":
    "acc-cee-2027-january-4-exam-noon-admit-card",
  "gurugram-water-shutdown-december30-end-times-conflict":
    "gurugram-water-shutdown-dec31-10am-update-dec29",
};

/** Slug whose URL should be the canonical for this article. */
export function duplicateCanonicalSlug(slug: string): string {
  return (
    MERGED_ARTICLE_REDIRECTS[slug] || DUPLICATE_ARTICLE_CANONICALS[slug] || slug
  );
}

/** True when this slug is the non-main copy of a duplicate or merged pair. */
export function isDuplicateArticleCopy(slug: string): boolean {
  return (
    Object.prototype.hasOwnProperty.call(DUPLICATE_ARTICLE_CANONICALS, slug) ||
    Object.prototype.hasOwnProperty.call(MERGED_ARTICLE_REDIRECTS, slug)
  );
}

function normalizeForCompare(value: string | null | undefined): string {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export type RepeatCandidate = {
  title: string;
  content?: string | null;
};

/**
 * True when a new post repeats an existing one: same title, or same body text.
 * Used by the publish flows so a repeat post returns the existing article
 * instead of creating a "-2" copy.
 */
export function isRepeatPost(
  incoming: RepeatCandidate,
  existing: RepeatCandidate
): boolean {
  const titleA = normalizeForCompare(incoming.title);
  const titleB = normalizeForCompare(existing.title);
  if (titleA && titleA === titleB) return true;
  const bodyA = normalizeForCompare(incoming.content);
  const bodyB = normalizeForCompare(existing.content);
  return bodyA.length >= 200 && bodyA === bodyB;
}

const STOP_WORDS: Record<string, true> = {};
"a an the and or of for to in on at by with from as is are was were be been has have had it its this that these those into over after before new news says said will can who what how why when about up out off than more most also per".split(" ").forEach(function (w) { STOP_WORDS[w] = true; });

function contentTokens(value: string | null | undefined): string[] {
  return normalizeForCompare(value).split(" ").filter(function (w) {
    return w.length > 1 && !STOP_WORDS[w];
  });
}

function jaccard(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const setA: Record<string, true> = {};
  a.forEach(function (x) { setA[x] = true; });
  const setB: Record<string, true> = {};
  b.forEach(function (x) { setB[x] = true; });
  let inter = 0;
  let union = 0;
  Object.keys(setA).forEach(function (k) { union++; if (setB[k]) inter++; });
  Object.keys(setB).forEach(function (k) { if (!setA[k]) union++; });
  return union ? inter / union : 0;
}

function shingles(tokens: string[], size: number): string[] {
  const out: string[] = [];
  for (let i = 0; i + size <= tokens.length; i++) out.push(tokens.slice(i, i + size).join(" "));
  return out;
}

/** Title similarity that alone marks a same-event rewrite. */
export const SAME_EVENT_TITLE_THRESHOLD = 0.6;
/** Lower title bar that counts only when the bodies also overlap. */
export const SAME_EVENT_TITLE_SUPPORT = 0.35;
/** Body word overlap that, with a similar title, marks a rewrite. */
export const SAME_EVENT_BODY_THRESHOLD = 0.25;
/** Two word shingle overlap that alone marks a rewrite of the same text. */
export const SAME_EVENT_SHINGLE_THRESHOLD = 0.5;

export type SameEventScore = {
  title: number;
  body: number;
  shingle: number;
  sameEvent: boolean;
};

/**
 * Scores how likely two stories cover the same event. A follow-up with new
 * facts normally shares the topic words in the title but little of the body,
 * so it stays below the bar.
 */
export function scoreSameEvent(
  incoming: RepeatCandidate,
  existing: RepeatCandidate
): SameEventScore {
  const title = jaccard(contentTokens(incoming.title), contentTokens(existing.title));
  const bodyA = contentTokens(incoming.content);
  const bodyB = contentTokens(existing.content);
  const body = jaccard(bodyA, bodyB);
  const shingle = jaccard(shingles(bodyA, 2), shingles(bodyB, 2));
  const sameEvent =
    title >= SAME_EVENT_TITLE_THRESHOLD ||
    (title >= SAME_EVENT_TITLE_SUPPORT && body >= SAME_EVENT_BODY_THRESHOLD) ||
    (bodyA.length >= 40 && shingle >= SAME_EVENT_SHINGLE_THRESHOLD);
  return { title, body, shingle, sameEvent };
}
