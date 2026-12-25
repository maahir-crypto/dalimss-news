import { getCategoriesByDbValue } from "@/lib/categories";
import { getAuthorPortrait } from "@/lib/author-portraits";
import {
  authorBoxes,
  authorSameAsUrls,
  getAuthorBox,
  type AuthorBoxProfile,
} from "@/lib/authorBoxes";
import {
  INDEX_AUTHOR_SLUGS,
  ORGANIZATION_ID,
  SITE_NAME,
  SITE_URL,
  absoluteImageUrl,
  authorSlug,
  canonicalAuthorName,
  isNewsroomByline,
} from "@/lib/seo";

/**
 * Value stored on Article.authorType when the publishing pipeline marks a
 * contributor. Send `authorType: "guest"` (or `guest: true`) on
 * POST /api/posts. The stored byline is not rewritten.
 */
export const GUEST_AUTHOR_TYPE = "guest";

const GUEST_TOKENS = new Set(["guest", "contributor", "contributors"]);

const HONORIFICS = new Set([
  "mr",
  "mrs",
  "ms",
  "miss",
  "dr",
  "prof",
  "professor",
  "shri",
  "smt",
  "sri",
]);

const JOB_TITLE_WORDS = [
  "director",
  "principal",
  "founder",
  "co-founder",
  "cofounder",
  "professor",
  "prof",
  "headmistress",
  "headmaster",
  "head",
  "editor",
  "teacher",
  "coordinator",
  "correspondent",
  "journalist",
  "reporter",
  "anchor",
  "ceo",
  "cto",
  "cfo",
  "coo",
  "chairman",
  "chairperson",
  "chair",
  "president",
  "officer",
  "manager",
  "secretary",
  "dean",
  "chancellor",
  "minister",
  "mla",
  "mp",
  "commissioner",
  "chief",
  "researcher",
  "scholar",
  "educator",
  "lecturer",
  "trustee",
  "proprietor",
  "consultant",
  "advisor",
  "adviser",
  "coach",
  "mentor",
  "registrar",
  "superintendent",
  "inspector",
  "faculty",
  "poet",
  "columnist",
  "writer",
  "novelist",
  "artist",
  "lawyer",
  "advocate",
  "doctor",
  "surgeon",
  "scientist",
  "fellow",
  "patron",
  "instructor",
  "trainer",
  "counsellor",
  "counselor",
  "provost",
  "warden",
  "bursar",
  "treasurer",
  "councillor",
  "mayor",
  "judge",
  "justice",
  "alumna",
  "alumnus",
  "alumni",
];

const ORGANISATION_WORDS = [
  "school",
  "schools",
  "college",
  "university",
  "institute",
  "institution",
  "academy",
  "trust",
  "foundation",
  "hospital",
  "ltd",
  "limited",
  "pvt",
  "inc",
  "organisation",
  "organization",
  "department",
  "ministry",
  "board",
  "council",
  "association",
  "society",
  "vidyalaya",
  "vidyapith",
  "kendra",
  "convent",
];

const GUEST_SOURCE_RE = /\bguest\b|q\s*&\s*a sent to|\bcontributed\b/i;
const EDUCATION_VOICES_RE = /education\s+voices/i;

export interface GuestAuthorInput {
  /** Article.authorType. "guest" or "contributor" is explicit. "staff" is not a guest. */
  authorType?: string | null;
  /** Pipeline boolean. True is the same flag as authorType "guest". */
  guest?: boolean | null;
  /** Author or CMS role, when one is stored. */
  role?: string | null;
  customAuthor?: string | null;
  category?: string | null;
  tags?: string | null;
  reportingBasis?: string | null;
  /** Source labels and any other text from the sources box. */
  sourcesText?: string | null;
  /** Curated author box already marked guest. */
  curatedGuest?: boolean | null;
  /** Curated staff profile. Staff stay staff even when a heuristic would match. */
  curatedStaff?: boolean | null;
}

export interface GuestIdentity {
  /** Person's name only. Stored byline is left unchanged. */
  name: string;
  /** Title and organisation on one line. Empty when neither is known. */
  roleLine: string;
  jobTitle: string;
  organizationName: string;
  /** True when a comma byline separated a name from a title or organisation. */
  split: boolean;
}

export interface GuestAuthorCard {
  name: string;
  roleLine: string;
  contributorLine: string;
  bio: string;
  pieceLine: string;
  initials: string;
  moreFromLabel: string;
}

function token(value: string | null | undefined): string {
  return (value || "").trim().toLowerCase();
}

function cleanField(value: string | null | undefined): string {
  return (value || "").replace(/\s+/g, " ").trim();
}

function tagTokens(tags: string | null | undefined): string[] {
  return (tags || "")
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Known newsroom staff. A title-style byline must not turn these people
 * into guests. Other non-guest author records are added below.
 */
const STAFF_AUTHOR_NAMES = new Set<string>([
  "fizaa madhok",
  "maahir madhok",
  "jhinuk barman",
  "saurav yadav",
  "dalimss editorial team",
]);

for (const [name, profile] of Object.entries(authorBoxes)) {
  if (!profile.guest) STAFF_AUTHOR_NAMES.add(name.trim().toLowerCase());
}

/** Spaces, apostrophes and commas that a CMS or browser may store. */
export function normalizeByline(value: string): string {
  return value
    .replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, " ")
    .replace(/[\u2018\u2019\u2032`\u00B4]/g, "'")
    .replace(/[\uFF0C\uFE50\u3001]/g, ",")
    .replace(/\s+/g, " ")
    .trim();
}

function hasWord(value: string, words: readonly string[]): boolean {
  const tokens = new Set(
    value
      .toLowerCase()
      .replace(/[^a-z0-9\u0900-\u097f]+/g, " ")
      .split(/\s+/)
      .filter(Boolean)
  );
  return words.some((word) => {
    const needle = word.toLowerCase();
    if (needle.includes(" ") || needle.includes("-")) {
      return value.toLowerCase().includes(needle);
    }
    return tokens.has(needle);
  });
}

function looksLikeJobTitle(value: string): boolean {
  return hasWord(value, JOB_TITLE_WORDS);
}

function looksLikeOrganisation(value: string): boolean {
  return hasWord(value, ORGANISATION_WORDS);
}

function looksLikePersonalName(name: string): boolean {
  if (!name || isNewsroomByline(name)) return false;
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length < 1 || parts.length > 6) return false;
  const words = parts.map((part) => part.replace(/[^A-Za-z\u0900-\u097F]/g, ""));
  return words.some((word) => word.length >= 2);
}

/**
 * A byline that ends in a Dalimss News newsroom role stays a staff byline.
 * School and college names that merely contain "Dalimss" are left for the
 * title and organisation check.
 */
function restIsNewsroomStaff(rest: string): boolean {
  return /\bdalimss news\b/i.test(rest);
}

export function joinRoleLine(jobTitle: string, organizationName: string): string {
  const title = jobTitle.trim();
  const organization = organizationName.trim();
  if (!title) return organization;
  if (
    !organization ||
    title === organization ||
    title.endsWith(`, ${organization}`)
  ) {
    return title;
  }
  return `${title}, ${organization}`;
}

/** Job title for schema, without the organisation repeated at the end. */
export function guestSchemaJobTitle(
  jobTitle: string,
  organizationName: string
): string {
  const title = jobTitle.trim();
  const organization = organizationName.trim();
  if (!title || title === organization) return "";
  const suffix = `, ${organization}`;
  if (organization && title.endsWith(suffix)) {
    return title.slice(0, -suffix.length).trim();
  }
  return title;
}

function isSiteOrganisation(name: string): boolean {
  return name.trim().toLowerCase() === SITE_NAME.toLowerCase();
}

/**
 * Split a display byline into a name and a role. Does not write anything back
 * to the article. Explicit title and organisation win over the parsed byline.
 */
export function splitAuthorByline(
  byline: string | null | undefined
): GuestIdentity {
  const full = normalizeByline(canonicalAuthorName(byline || ""));
  const unchanged: GuestIdentity = {
    name: full,
    roleLine: "",
    jobTitle: "",
    organizationName: "",
    split: false,
  };
  const comma = full.indexOf(",");
  if (comma === -1) return unchanged;

  const name = full.slice(0, comma).trim();
  const rest = full.slice(comma + 1).trim();
  // Split on the comma itself. Do not require a job-title dictionary:
  // a guest can already be known from sources or Education Voices, and
  // the dictionary must not be what keeps the full byline on the page.
  if (!name || !rest || !looksLikePersonalName(name)) return unchanged;
  if (restIsNewsroomStaff(rest) && !looksLikeOrganisation(rest)) return unchanged;

  const secondComma = rest.indexOf(",");
  let jobTitle = "";
  let organizationName = "";
  if (secondComma === -1) {
    if (looksLikeJobTitle(rest) && !looksLikeOrganisation(rest)) {
      jobTitle = rest;
    } else if (looksLikeOrganisation(rest) && !looksLikeJobTitle(rest)) {
      organizationName = rest;
    } else {
      jobTitle = rest;
    }
  } else {
    jobTitle = rest.slice(0, secondComma).trim();
    organizationName = rest.slice(secondComma + 1).trim();
  }

  return {
    name,
    roleLine: joinRoleLine(jobTitle, organizationName),
    jobTitle,
    organizationName,
    split: true,
  };
}

function isStaffAuthorName(name: string): boolean {
  const key = normalizeByline(canonicalAuthorName(name)).toLowerCase();
  if (!key) return false;
  if (STAFF_AUTHOR_NAMES.has(key) || isNewsroomByline(key)) return true;
  const slug = authorSlug(key);
  if (slug && INDEX_AUTHOR_SLUGS.has(slug)) return true;
  if (getAuthorPortrait(name)) return true;
  const box = getAuthorBox(name);
  return Boolean(box && !box.guest);
}

export function resolveGuestIdentity(input: {
  customAuthor?: string | null;
  jobTitle?: string | null;
  organizationName?: string | null;
}): GuestIdentity {
  const split = splitAuthorByline(input.customAuthor);
  const jobTitle = cleanField(input.jobTitle) || split.jobTitle;
  const organizationName =
    cleanField(input.organizationName) || split.organizationName;
  return {
    name: split.name,
    jobTitle,
    organizationName,
    roleLine: joinRoleLine(jobTitle, organizationName),
    split: split.split,
  };
}

/** Name shown in public. A guest byline keeps only the person. */
export function publicAuthorName(stored: string | null | undefined): string {
  const name = resolveGuestIdentity({ customAuthor: stored }).name;
  return name || canonicalAuthorName(stored || "");
}

/** Author archive path. Guest comma bylines use the person's name. */
export function publicAuthorPath(stored: string | null | undefined): string {
  const slug = authorSlug(publicAuthorName(stored));
  return slug ? `/author/${slug}` : "/authors";
}

/**
 * Names that should match this byline, including the person parsed out of a
 * guest comma byline. Stored rows are not modified.
 */
export function expandAuthorLookupNames(variants: string[]): string[] {
  const names = new Set<string>();
  for (const variant of variants) {
    const canonical = canonicalAuthorName(variant);
    if (!canonical) continue;
    names.add(canonical);
    // Stored spellings that map to a canonical name (a typo, or a departed
    // journalist now shown as Dalimss News Desk) must still match their rows.
    const raw = variant.trim();
    if (raw && raw.toLowerCase() !== canonical.toLowerCase()) names.add(raw);
    const split = splitAuthorByline(canonical);
    if (split.split && split.name) names.add(split.name);
  }
  return Array.from(names);
}

function hasGuestTag(tags: string | null | undefined): boolean {
  return tagTokens(tags).some((tag) => GUEST_TOKENS.has(tag));
}

function sourcesMentionGuest(
  reportingBasis: string | null | undefined,
  sourcesText: string | null | undefined
): boolean {
  const text = `${reportingBasis || ""}\n${sourcesText || ""}`;
  return GUEST_SOURCE_RE.test(text);
}

function hasEducationVoices(
  category: string | null | undefined,
  tags: string | null | undefined
): boolean {
  return EDUCATION_VOICES_RE.test(`${category || ""}\n${tags || ""}`);
}

/**
 * Single guest check for article pages, author pages and schema.
 * An explicit authorType, guest flag, role or contributor tag wins.
 * Otherwise a sources line, an Education Voices label, or a byline of
 * "Name, title or organisation" is enough. Newsroom labels and curated
 * staff profiles are never guests.
 */
export function isGuestAuthor(input: GuestAuthorInput): boolean {
  const stored = normalizeByline(canonicalAuthorName(input.customAuthor || ""));
  const person = splitAuthorByline(stored).name || stored;
  if (isNewsroomByline(stored) || isNewsroomByline(person)) return false;
  if (isStaffAuthorName(stored) || isStaffAuthorName(person)) return false;
  if (token(input.authorType) === "staff") return false;
  if (input.curatedStaff && !input.curatedGuest) return false;

  if (input.guest === true || input.curatedGuest === true) return true;
  if (GUEST_TOKENS.has(token(input.authorType))) return true;
  if (GUEST_TOKENS.has(token(input.role))) return true;
  if (hasGuestTag(input.tags)) return true;
  if (sourcesMentionGuest(input.reportingBasis, input.sourcesText)) return true;
  if (hasEducationVoices(input.category, input.tags)) return true;
  const split = splitAuthorByline(stored);
  if (
    split.split &&
    (looksLikeJobTitle(split.roleLine) || looksLikeOrganisation(split.roleLine))
  ) {
    return true;
  }
  return false;
}

export function storyInEducation(category: string | null | undefined): boolean {
  return getCategoriesByDbValue(category).some(
    (categoryItem) => categoryItem.slug === "education"
  );
}

export function guestContributorLine(
  inEducation: boolean,
  language?: string | null
): string {
  if (language === "hi") {
    return inEducation
      ? "दलिम्स न्यूज़ शिक्षा की अतिथि योगदानकर्ता"
      : "दलिम्स न्यूज़ की अतिथि योगदानकर्ता";
  }
  return inEducation
    ? "Guest contributor to Dalimss News Education"
    : "Guest contributor to Dalimss News";
}

export function guestPieceLine(count: number, language?: string | null): string {
  if (!Number.isFinite(count) || count < 1) return "";
  if (language === "hi") {
    return count === 1
      ? "दलिम्स न्यूज़ को 1 लेख योगदान"
      : `दलिम्स न्यूज़ को ${count} लेख योगदान`;
  }
  return count === 1
    ? "Contributed 1 piece to Dalimss News"
    : `Contributed ${count} pieces to Dalimss News`;
}

/**
 * Initials from the clean name. The first two name tokens are used, so
 * "Archana S Mankotia" is "AS" and "Fizaa Madhok" is "FM".
 */
export function guestInitials(name: string): string {
  const parts = name
    .split(/\s+(?:and|&)\s+/i)[0]
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[^A-Za-z0-9\u0900-\u097F]/g, ""))
    .filter(Boolean)
    .filter((part) => !HONORIFICS.has(part.toLowerCase()));
  if (parts.length === 0) return "";
  const first = parts[0].charAt(0);
  const second = parts.length > 1 ? parts[1].charAt(0) : "";
  return `${first}${second}`.toUpperCase();
}

/** Copy for the article-page guest card. Bio is passed through, never written here. */
export function guestAuthorCard(input: {
  customAuthor?: string | null;
  language?: string | null;
  category?: string | null;
  jobTitle?: string | null;
  organizationName?: string | null;
  bio?: string | null;
  storyCount?: number | null;
}): GuestAuthorCard {
  const identity = resolveGuestIdentity(input);
  const count =
    input.storyCount && input.storyCount > 0 ? Math.floor(input.storyCount) : 0;
  return {
    name: identity.name,
    roleLine: identity.roleLine,
    contributorLine: guestContributorLine(
      storyInEducation(input.category),
      input.language
    ),
    bio: cleanField(input.bio),
    pieceLine: guestPieceLine(count, input.language),
    initials: guestInitials(identity.name),
    moreFromLabel:
      input.language === "hi"
        ? `${identity.name} की सभी खबरें`
        : `More from ${identity.name}`,
  };
}

/**
 * Pipeline flag. Undefined when the request does not mention a guest.
 * "guest" and `guest: true` store authorType "guest". "staff" forces a
 * staff byline. An explicit empty value stores null.
 */
export function authorTypeFromPipeline(body: {
  authorType?: unknown;
  guest?: unknown;
}): "guest" | "staff" | null | undefined {
  if (body.authorType === undefined && body.guest === undefined) return undefined;
  const typed = String(body.authorType ?? "")
    .trim()
    .toLowerCase();
  if (GUEST_TOKENS.has(typed)) return "guest";
  if (typed === "staff") return "staff";
  if (body.guest === true || body.guest === "true" || body.guest === 1 || body.guest === "1") {
    return "guest";
  }
  if (body.guest === false || body.guest === "false" || body.guest === 0 || body.guest === "0") {
    return "staff";
  }
  return null;
}

export function guestAuthorWriteData(body: {
  authorType?: unknown;
  guest?: unknown;
  jobTitle?: unknown;
  authorJobTitle?: unknown;
  organization?: unknown;
  organizationName?: unknown;
  authorOrganization?: unknown;
}): {
  authorType?: "guest" | "staff" | null;
  authorJobTitle?: string | null;
  authorOrganization?: string | null;
} {
  const data: {
    authorType?: "guest" | "staff" | null;
    authorJobTitle?: string | null;
    authorOrganization?: string | null;
  } = {};
  const authorType = authorTypeFromPipeline(body);
  if (authorType !== undefined) data.authorType = authorType;
  const jobTitle = optionalAuthorField(
    body.jobTitle !== undefined ? body.jobTitle : body.authorJobTitle
  );
  if (jobTitle !== undefined) data.authorJobTitle = jobTitle;
  const organization = optionalAuthorField(
    body.organization !== undefined
      ? body.organization
      : body.organizationName !== undefined
        ? body.organizationName
        : body.authorOrganization
  );
  if (organization !== undefined) data.authorOrganization = organization;
  return data;
}

export function optionalAuthorField(value: unknown): string | null | undefined {
  if (value === undefined) return undefined;
  const text = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();
  return text || null;
}

export interface ArticleAuthorNodeInput {
  authorName: string;
  authorUrl?: string;
  authorProfile?: AuthorBoxProfile | null;
  newsroomByline: boolean;
  guest: boolean;
  identity: GuestIdentity;
  imageUrl?: string | null;
}

/**
 * schema.org author node. Guests are a Person with affiliation.
 * Staff keep worksFor. Newsroom desks are the publishing Organization.
 */
export function buildArticleAuthorNode(input: ArticleAuthorNodeInput): unknown {
  const authorUrl = input.authorUrl || `${SITE_URL}/authors`;

  if (input.newsroomByline) {
    return {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    };
  }

  if (input.authorProfile?.guest && input.authorProfile.contributors?.length) {
    return input.authorProfile.contributors.map((person) => ({
      "@type": "Person",
      name: person.name,
      url: authorUrl,
      jobTitle: person.jobTitle,
      affiliation: {
        "@type": "Organization",
        name: person.organizationName,
      },
    }));
  }

  if (input.guest && !input.newsroomByline) {
    const name = input.identity.name || input.authorName;
    const organization = input.identity.organizationName.trim();
    const jobTitle = guestSchemaJobTitle(input.identity.jobTitle, organization);
    const photo = cleanField(input.imageUrl || input.authorProfile?.photoUrl);
    const sameAs = authorSameAsUrls(input.authorProfile);
    const alternateName = input.authorProfile?.alternateName?.filter(Boolean) ?? [];
    return {
      "@type": "Person",
      name,
      url: `${SITE_URL}${publicAuthorPath(name)}`,
      ...(alternateName.length > 0 ? { alternateName } : {}),
      ...(jobTitle ? { jobTitle } : {}),
      ...(organization && !isSiteOrganisation(organization)
        ? {
            affiliation: {
              "@type": "Organization",
              name: organization,
            },
          }
        : {}),
      ...(photo ? { image: absoluteImageUrl(photo) } : {}),
      ...(sameAs.length > 0 ? { sameAs } : {}),
    };
  }

  const profileSameAs = authorSameAsUrls(input.authorProfile);
  return {
    "@type": "Person",
    name: input.authorName,
    url: authorUrl,
    ...(input.authorProfile && !input.newsroomByline
      ? {
          "@type": "Person",
          ...(input.authorProfile.alternateName &&
          input.authorProfile.alternateName.length > 0
            ? { alternateName: input.authorProfile.alternateName }
            : {}),
          jobTitle: input.authorProfile.jobTitle,
          ...(input.authorProfile.photoUrl
            ? { image: absoluteImageUrl(input.authorProfile.photoUrl) }
            : {}),
          ...(input.authorProfile.guest &&
          input.authorProfile.organizationName.trim() === SITE_NAME
            ? {}
            : {
                worksFor: {
                  "@type": "Organization",
                  name: input.authorProfile.organizationName,
                },
              }),
          ...(profileSameAs.length > 0 ? { sameAs: profileSameAs } : {}),
        }
      : {}),
  };
}

/**
 * Public author URL for a stored byline. The canonical slug is the person's
 * name. A request for the longer job-title slug redirects there, and the
 * clean slug never redirects back to the long one.
 */
export function authorPageTarget(
  requestedSlug: string,
  storedByline: string | null | undefined
): { displayName: string; canonicalSlug: string } {
  const stored = normalizeByline(canonicalAuthorName(storedByline || ""));
  const split = splitAuthorByline(stored);
  const displayName = split.split ? split.name : stored;
  const canonicalSlug = authorSlug(displayName) || requestedSlug;
  return { displayName, canonicalSlug };
}

export interface ArticleAuthorViewInput {
  customAuthor?: string | null;
  authorType?: string | null;
  authorJobTitle?: string | null;
  authorOrganization?: string | null;
  category?: string | null;
  tags?: string | null;
  reportingBasis?: string | null;
  sourcesText?: string | null;
  language?: string | null;
  storyCount?: number | null;
  bio?: string | null;
  imageUrl?: string | null;
}

export interface ArticleAuthorView {
  newsroom: boolean;
  guest: boolean;
  joint: boolean;
  name: string;
  roleLine: string;
  contributorLine: string;
  pieceLine: string;
  bio: string;
  initials: string;
  moreFromLabel: string;
  authorPath: string;
  photoUrl: string;
  photoAlt: string;
  curated: AuthorBoxProfile | null;
  schemaAuthor: unknown;
}

/**
 * One presentation for the article byline, the author box and the
 * Person node. The box and the schema both read this, so a guest
 * cannot be detected in one place and left unsplit in the other.
 */
export function articleAuthorView(
  input: ArticleAuthorViewInput
): ArticleAuthorView {
  const named = Boolean((input.customAuthor || "").trim());
  const stored = normalizeByline(
    canonicalAuthorName(input.customAuthor || "")
  );
  const newsroom = !named || isNewsroomByline(stored);
  const curated = newsroom ? null : getAuthorBox(stored);
  const guest =
    !newsroom &&
    isGuestAuthor({
      customAuthor: stored,
      authorType: input.authorType,
      category: input.category,
      tags: input.tags,
      reportingBasis: input.reportingBasis,
      sourcesText: input.sourcesText,
      curatedGuest: Boolean(curated?.guest),
      curatedStaff: Boolean(curated && !curated.guest),
    });
  const identity = resolveGuestIdentity({
    customAuthor: stored,
    jobTitle: guest
      ? input.authorJobTitle || (curated?.guest ? curated.jobTitle : undefined)
      : undefined,
    organizationName: guest
      ? input.authorOrganization ||
        (curated?.guest ? curated.organizationName : undefined)
      : undefined,
  });
  const joint = Boolean(
    curated?.guest && curated.contributors && curated.contributors.length > 0
  );
  const name = guest
    ? identity.name
    : curated?.name || stored || "Dalimss News Desk";
  const slug = authorSlug(name);
  const authorPath = named && slug ? `/author/${slug}` : "/authors";
  const card =
    guest && !joint
      ? guestAuthorCard({
          customAuthor: stored,
          language: input.language,
          category: input.category,
          jobTitle: identity.jobTitle,
          organizationName: identity.organizationName,
          bio: (curated?.guest ? curated.bio : "") || input.bio || "",
          storyCount: input.storyCount,
        })
      : null;
  const photoUrl = (
    curated?.photoUrl ||
    getAuthorPortrait(name) ||
    input.imageUrl ||
    ""
  ).trim();
  return {
    newsroom,
    guest,
    joint,
    name: card?.name || name,
    roleLine: card?.roleLine || "",
    contributorLine: card?.contributorLine || "",
    pieceLine: card?.pieceLine || "",
    bio: card?.bio || "",
    initials: card?.initials || guestInitials(name),
    moreFromLabel: card?.moreFromLabel || `More from ${name}`,
    authorPath,
    photoUrl,
    photoAlt: curated?.photoAlt || name,
    curated,
    schemaAuthor: buildArticleAuthorNode({
      authorName: name,
      authorUrl: `${SITE_URL}${authorPath}`,
      authorProfile: curated,
      newsroomByline: newsroom,
      guest,
      identity,
      imageUrl: photoUrl,
    }),
  };
}
