import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  JOBS_GURUGRAM_PATH,
  JOBS_PATH,
  JOBS_VARANASI_PATH,
  jobsArticleWhere,
  jobsFaqs,
  jobsHubCopy,
  jobsPathsForArticle,
  jobsTokenWhere,
  matchesJobsCity,
  matchesJobsStory,
} from "./jobsHub";

assert.equal(matchesJobsStory({ title: "BHU teaching posts walk-in", slug: "bhu-teaching-posts", tags: "jobs" }), true);
assert.equal(matchesJobsStory({ title: "Varanasi library timings", slug: "varanasi-library", tags: "library" }), false);
assert.equal(
  matchesJobsStory({
    title: "Karaundi Rojgar Mela registration",
    slug: "varanasi-karaundi-job-fair-registration",
    tags: "rojgar-mela",
  }),
  true
);
assert.equal(
  matchesJobsCity(
    { title: "Varanasi hospital jobs", slug: "varanasi-hospital-jobs", category: "Varanasi" },
    "varanasi"
  ),
  true
);
assert.equal(
  matchesJobsCity(
    { title: "Varanasi hospital jobs", slug: "varanasi-hospital-jobs", category: "Varanasi" },
    "gurugram"
  ),
  false
);
assert.equal(
  matchesJobsCity(
    { title: "Gurugram hotel hiring", slug: "gurugram-hotel-hiring", category: "Gurugram" },
    "gurugram"
  ),
  true
);

assert.deepEqual(
  jobsPathsForArticle({
    title: "Varanasi vacancy for staff nurse",
    slug: "varanasi-staff-nurse-vacancy",
    category: "Varanasi",
    tags: "vacancy",
  }),
  [JOBS_PATH, JOBS_VARANASI_PATH]
);
assert.deepEqual(
  jobsPathsForArticle({
    title: "Library hours",
    slug: "library-hours",
    category: "Varanasi",
  }),
  []
);

const where = jobsArticleWhere();
assert.ok(JSON.stringify(where).includes("title"));
assert.equal(JSON.stringify(where).includes('"content"'), false);
assert.ok(jobsTokenWhere().length > 10);

for (const city of [null, "varanasi", "gurugram"] as const) {
  const copy = jobsHubCopy(city);
  const blob = `${copy.seoTitle} ${copy.h1} ${copy.description} ${copy.intro}`;
  assert.equal(/[\u2013\u2014]/.test(blob), false, blob);
  assert.equal(/verification fee/i.test(blob), false, blob);
  assert.equal(/\b(DLF|GTA|Zuplerno)\b/.test(blob), false, blob);
  assert.ok(copy.seoTitle.length <= 80, copy.seoTitle);
  assert.ok(copy.description.length <= 160, copy.description);
  for (const faq of jobsFaqs(city)) {
    const faqBlob = faq.question + faq.answer;
    assert.equal(/[\u2013\u2014]/.test(faqBlob), false, faqBlob);
    assert.equal(/verification fee/i.test(faqBlob), false, faqBlob);
  }
}

{
  const varanasi = `${jobsHubCopy("varanasi").seoTitle} ${jobsHubCopy("varanasi").h1} ${jobsHubCopy("varanasi").description} ${jobsHubCopy("varanasi").intro} ${jobsFaqs("varanasi").map((faq) => faq.question + faq.answer).join(" ")}`.toLowerCase();
  for (const keyword of ["varanasi jobs", "banaras naukri", "varanasi rojgar mela", "sarkari naukri", "local jobs varanasi"]) {
    assert.ok(varanasi.includes(keyword), keyword);
  }
  const gurugram = `${jobsHubCopy("gurugram").seoTitle} ${jobsHubCopy("gurugram").h1} ${jobsHubCopy("gurugram").description} ${jobsHubCopy("gurugram").intro} ${jobsFaqs("gurugram").map((faq) => faq.question + faq.answer).join(" ")}`.toLowerCase();
  for (const keyword of ["gurugram jobs", "gurgaon walk-in jobs", "haryana jobs", "gurugram vacancies"]) {
    assert.ok(gurugram.includes(keyword), keyword);
  }
}

{
  const page = readFileSync(new URL("../components/JobsHubPage.tsx", import.meta.url), "utf8");
  assert.ok(page.includes('"@type": "CollectionPage"'));
  assert.ok(page.includes('"@type": "FAQPage"'));
  assert.equal(page.includes("JobPosting"), false);
  assert.ok(page.includes("AppInstallCta"));
  assert.ok(page.includes("appCtaForJobsHub"));
}

{
  const sitemap = readFileSync(new URL("../pages/sitemap.xml.ts", import.meta.url), "utf8");
  assert.ok(sitemap.includes("JOBS_PATH"));
  assert.ok(sitemap.includes("JOBS_VARANASI_PATH"));
  assert.ok(sitemap.includes("JOBS_GURUGRAM_PATH"));
  assert.ok(sitemap.includes("jobsLastMod"));
}

{
  const loader = readFileSync(new URL("./jobsHub.ts", import.meta.url), "utf8");
  assert.ok(loader.includes("take: 400"));
  assert.equal(loader.includes("content: { contains"), false);
}

assert.equal(JOBS_GURUGRAM_PATH, "/jobs/gurugram");

console.log("jobsHub.test.ts ok");
