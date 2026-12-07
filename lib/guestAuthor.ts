import { getCategoriesByDbValue } from "@/lib/categories";
import { authorSameAsUrls, type AuthorBoxProfile } from "@/lib/authorBoxes";
import {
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

const JOB_TITLE_RE = new RegExp(
  `\\b(?:${JOB_TITLE_WORDS.join("|")})\\b`,
  "i"
);
const ORGANISATION_RE = new RegExp(
  `\\b(?:${ORGANISATION_WORDS.join("|")})\\b`,
  "i"
);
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

function looksLikeJobTitle(value: string): boolean {
  return JOB_TITLE_RE.test(value);
}

function looksLikeOrganisation(value: string): boolean {
  return ORGANISATION_RE.test(value);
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
  const full = canonicalAuthorName(byline || "");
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
  if (!name || !rest || !looksLikePersonalName(name)) return unchanged;
  if (restIsNewsroomStaff(rest)) return unchanged;
  if (!looksLikeJobTitle(rest) && !looksLikeOrganisation(rest)) return unchanged;

  const secondComma = rest.indexOf(",");
  let jobTitle = "";
  let organizationName = "";
  if (secondComma === -1) {
    if (looksLikeJobTitle(rest) && !looksLikeOrganisation(rest)) {
      jobTitle = rest;
    } else {
      organizationName = rest;
    }
  } else {
    const first = rest.slice(0, secondComma).trim();
    const after = rest.slice(secondComma + 1).trim();
    if (looksLikeJobTitle(first)) {
      jobTitle = first;
      organizationName = after;
    } else if (looksLikeOrganisation(rest)) {
      organizationName = rest;
    } else {
      jobTitle = first;
      organizationName = after;
    }
  }

  return {
    name,
    roleLine: joinRoleLine(jobTitle, organizationName),
    jobTitle,
    organizationName,
    split: true,
  };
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
  const stored = canonicalAuthorName(input.customAuthor || "");
  if (isNewsroomByline(stored)) return false;
  if (token(input.authorType) === "staff") return false;
  if (input.curatedStaff && !input.curatedGuest) return false;

  if (input.guest === true || input.curatedGuest === true) return true;
  if (GUEST_TOKENS.has(token(input.authorType))) return true;
  if (GUEST_TOKENS.has(token(input.role))) return true;
  if (hasGuestTag(input.tags)) return true;
  if (sourcesMentionGuest(input.reportingBasis, input.sourcesText)) return true;
  if (hasEducationVoices(input.category, input.tags)) return true;
  if (splitAuthorByline(stored).split) return true;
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
 * Staff keep worksFor. Newsroom bylines stay a plain Person.
 */
export function buildArticleAuthorNode(input: ArticleAuthorNodeInput): unknown {
  const authorUrl = input.authorUrl || `${SITE_URL}/authors`;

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
