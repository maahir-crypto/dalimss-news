import { duplicateCanonicalSlug, isDuplicateArticleCopy } from "./duplicateArticles";

export type RelatedStorySource = {
  id: number;
  slug: string;
  title: string;
  category?: string | null;
  tags?: string | null;
};

const BROAD = new Set(["india", "national", "national news", "news", "dalimss news"]);
const STOP = new Set((
  "the and for from with into over after before about this that these those what when where which while how why who will have has had are was were its their your our not new latest news today update updates check checks official says said india indian dalimss " +
  "january february march april may june july august september october november december jan feb mar apr jun jul aug sep sept oct nov dec " +
  "full details know list hold explained guide steps more here day days year years rs inr " +
  "के की का को में और से पर है हैं लिए यह इस एक भी तक कर किया गई गया होगा होगी आज खबर समाचार जाने जानें"
).split(/\s+/));

function canonicalWord(word: string): string {
  if (word === "banaras" || word === "benares" || word === "kashi" || word === "वाराणसी" || word === "बनारस") return "varanasi";
  if (word === "gurgaon" || word === "गुरुग्राम") return "gurugram";
  const plurals: { [key: string]: string } = {
    schools: "school", exams: "examination", exam: "examination", examinations: "examination",
    students: "student", results: "result", admissions: "admission", scholarships: "scholarship",
    holidays: "holiday", hospitals: "hospital", phones: "phone", cars: "car", jobs: "job",
    registrations: "registration", prices: "price", dates: "date", tests: "test",
  };
  return plurals[word] || word;
}

function words(value?: string | null): string[] {
  return String(value || "").toLowerCase().replace(/<[^>]*>/g, " ")
    .split(/[^a-z0-9\u0900-\u097f]+|[\u0964\u0965]/)
    .filter(Boolean);
}

export function relatedCategories(category?: string | null): string[] {
  return String(category || "").split(",").map((c) => c.trim()).filter(Boolean);
}

export function specificRelatedCategories(category?: string | null): string[] {
  const all = relatedCategories(category);
  const specific = all.filter((c) => !BROAD.has(c.toLowerCase()));
  return specific.length ? specific : all;
}

function topicWords(value?: string | null): string[] {
  const out: string[] = [];
  for (const original of words(value)) {
    if (STOP.has(original) || /^[0-9]+$/.test(original)) continue;
    if (original.length < 3) continue;
    const word = canonicalWord(original);
    if (!STOP.has(word) && out.indexOf(word) === -1) out.push(word);
  }
  return out;
}

/** Original headline words for a bounded database search. */
export function relatedSearchTerms(title: string): string[] {
  const out: string[] = [];
  for (const word of words(title)) {
    if (word.length < 3 || STOP.has(word) || /^[0-9]+$/.test(word)) continue;
    const normalized = canonicalWord(word);
    if (normalized === "varanasi" || normalized === "gurugram") continue;
    if (["price", "date", "guide"].indexOf(normalized) !== -1) continue;
    if (out.indexOf(word) === -1) out.push(word);
    if (out.length === 4) break;
  }
  return out;
}

function tagSet(tags?: string | null): Set<string> {
  return new Set(String(tags || "").replace(/[\[\]"]/g, "").toLowerCase().split(",").map((t) => t.trim()).filter((t) => t.length > 1));
}

function cityOf(article: RelatedStorySource): Set<string> {
  const cities = new Set<string>();
  const cats = relatedCategories(article.category).map((c) => canonicalWord(c.toLowerCase()));
  for (const c of cats) {
    if (c === "varanasi" || c === "gurugram") cities.add(c);
  }
  return cities;
}

export function rankRelatedStories<T extends RelatedStorySource>(
  article: RelatedStorySource,
  candidates: readonly T[],
  limit = 6
): T[] {
  const sourceTitle = new Set(topicWords(article.title));
  const sourceTags = tagSet(article.tags);
  const sourceCats = new Set(specificRelatedCategories(article.category).map((c) => canonicalWord(c.toLowerCase())));
  const sourceCity = cityOf(article);
  const seen = new Set<string>([duplicateCanonicalSlug(article.slug)]);
  const ranked: { item: T; score: number; index: number }[] = [];

  candidates.forEach((candidate, index) => {
    const canonical = duplicateCanonicalSlug(candidate.slug);
    if (candidate.id === article.id || isDuplicateArticleCopy(candidate.slug) || seen.has(canonical)) return;
    seen.add(canonical);
    let score = 0;
    for (const word of topicWords(candidate.title)) {
      if (!sourceTitle.has(word)) continue;
      score += word === "varanasi" || word === "gurugram" ? 1 : 4;
    }
    let tags = 0;
    tagSet(candidate.tags).forEach((tag) => { if (sourceTags.has(tag)) tags += 1; });
    score += Math.min(tags, 2) * 3;
    for (const cat of relatedCategories(candidate.category)) {
      if (sourceCats.has(canonicalWord(cat.toLowerCase()))) score += 5;
    }
    const candidateCity = cityOf(candidate);
    if (sourceCity.size && candidateCity.size) {
      let shared = false;
      candidateCity.forEach((city) => { if (sourceCity.has(city)) shared = true; });
      if (!shared) score -= 10;
    }
    ranked.push({ item: candidate, score, index });
  });
  ranked.sort((a, b) => b.score - a.score || a.index - b.index);
  return ranked.slice(0, limit).map((row) => row.item);
}
