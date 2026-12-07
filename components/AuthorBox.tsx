import Image from "next/image";
import { formatAuthorRole, type AuthorBoxProfile } from "@/lib/authorBoxes";
import { AuthorProfileLinks } from "@/components/AuthorProfileLinks";
import { isOptimizableImageSrc } from "@/lib/optimizableImage";

export interface AuthorFallback {
  name: string;
  href: string;
  storyCount: number | null;
  topCategory: string | null;
}

export interface GuestAuthorView {
  name: string;
  roleLine: string;
  contributorLine: string;
  bio: string;
  pieceLine: string;
  initials: string;
  moreFromLabel: string;
  moreFromHref?: string | null;
  photoUrl?: string | null;
  photoAlt?: string | null;
}

interface AuthorBoxProps {
  author?: AuthorBoxProfile | null;
  fallback?: AuthorFallback | null;
  language?: string | null;
  /**
   * Guest card. The name is the person only. Title and organisation sit
   * on the next line. Staff boxes leave this unset.
   */
  guestView?: GuestAuthorView | null;
  /**
   * Archive link for a guest who has other published articles.
   * Leave unset when this piece is their only one.
   */
  moreFromHref?: string | null;
}

function storiesOnDalimss(count: number): string {
  return count === 1
    ? "1 story on Dalimss News"
    : `${count} stories on Dalimss News`;
}

function englishFallbackLine(fallback: AuthorFallback): string {
  const base = `${fallback.name} reports for Dalimss News.`;
  if (!fallback.storyCount || fallback.storyCount < 1) return base;
  const stories = storiesOnDalimss(fallback.storyCount);
  if (fallback.topCategory) {
    return `${base} ${stories}, most often in ${fallback.topCategory}.`;
  }
  return `${base} ${stories}.`;
}

function hindiStoryCount(count: number): string {
  return count === 1 ? "1 खबर" : `${count} खबरें`;
}

function hindiFallbackLine(fallback: AuthorFallback): string {
  const base = `दलिम्स न्यूज़ पर ${fallback.name} की खबरें`;
  if (!fallback.storyCount || fallback.storyCount < 1) return `${base}.`;
  if (fallback.topCategory) {
    return `${base}. ${hindiStoryCount(fallback.storyCount)}, सबसे अधिक ${fallback.topCategory} में.`;
  }
  return `${base}. ${hindiStoryCount(fallback.storyCount)}.`;
}

const HONORIFICS = new Set(["mr", "mrs", "ms", "dr", "prof", "shri", "smt"]);

function authorInitials(name: string): string {
  const parts = name
    .split(/\s+(?:and|&)\s+/i)[0]
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[^A-Za-z0-9\u0900-\u097F]/g, ""))
    .filter(Boolean);
  const named = parts.filter((part) => !HONORIFICS.has(part.toLowerCase()));
  if (named.length > 0) parts.splice(0, parts.length, ...named);
  if (parts.length === 0) return "";
  const first = parts[0].charAt(0);
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
  return `${first}${last}`.toUpperCase();
}

function AuthorPhoto({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  if (isOptimizableImageSrc(src)) {
    return (
      <Image
        src={src}
        alt={alt}
        width={80}
        height={80}
        sizes="80px"
        quality={70}
        loading="lazy"
        className="h-20 w-20 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      width={80}
      height={80}
      loading="lazy"
      className="h-20 w-20 shrink-0 rounded-full object-cover"
    />
  );
}

export function AuthorBox({
  author,
  fallback,
  language,
  guestView,
  moreFromHref,
}: AuthorBoxProps) {
  if (guestView?.name) {
    const isHindiGuest = language === "hi";
    const photo = guestView.photoUrl?.trim() || "";
    return (
      <section className="mt-8 rounded-lg border border-gray-200 bg-gray-50 px-4 py-4 sm:px-5">
        <h2 className="mb-4 text-base font-bold text-gray-900">
          {isHindiGuest ? "लेखक के बारे में" : "About the author"}
        </h2>
        <div className="flex flex-col items-start gap-4 sm:flex-row">
          {photo ? (
            <AuthorPhoto src={photo} alt={guestView.photoAlt || guestView.name} />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xl font-semibold text-gray-800"
            >
              {guestView.initials}
            </div>
          )}
          <div className="min-w-0 text-sm leading-relaxed text-gray-700">
            <p className="font-semibold text-gray-900">{guestView.name}</p>
            {guestView.roleLine ? (
              <p className="mb-2 text-gray-600">{guestView.roleLine}</p>
            ) : null}
            <p>{guestView.contributorLine}</p>
            {guestView.bio ? <p className="mt-2">{guestView.bio}</p> : null}
            {guestView.pieceLine ? <p className="mt-2">{guestView.pieceLine}</p> : null}
            {guestView.moreFromHref ? (
              <p className="mt-2">
                <a
                  href={guestView.moreFromHref}
                  className="font-medium text-blue-600 hover:underline"
                >
                  {guestView.moreFromLabel}
                </a>
              </p>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  if (!author && !fallback?.name) return null;

  if (author?.guest && author.contributors && author.contributors.length > 0) {
    const isHindiJoint = language === "hi";
    return (
      <section className="mt-8 rounded-lg border border-gray-200 bg-gray-50 px-4 py-4 sm:px-5">
        <h2 className="mb-4 text-base font-bold text-gray-900">
          {isHindiJoint ? "लेखकों के बारे में" : "About the authors"}
        </h2>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-500">
          {isHindiJoint ? "अतिथि योगदानकर्ता" : "Guest contributors"}
        </p>
        <div className="space-y-4">
          {author.contributors.map((person) => (
            <div key={person.name} className="flex flex-col items-start gap-4 sm:flex-row">
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gray-200 text-lg font-semibold text-gray-800"
              >
                {authorInitials(person.name)}
              </div>
              <div className="min-w-0 text-sm leading-relaxed text-gray-700">
                <p className="font-semibold text-gray-900">{person.name}</p>
                <p className="mb-1 text-gray-600">
                  {person.jobTitle}, {person.organizationName}
                </p>
                <p>{person.bio}</p>
              </div>
            </div>
          ))}
        </div>
        {moreFromHref ? (
          <p className="mt-3 text-sm">
            <a href={moreFromHref} className="font-medium text-blue-600 hover:underline">
              {isHindiJoint ? "इन लेखकों की सभी खबरें" : "More from these authors"}
            </a>
          </p>
        ) : null}
      </section>
    );
  }

  const isHindi = language === "hi";
  const heading = isHindi ? "लेखक के बारे में" : "About the author";
  const showPhoto = Boolean(author && (!author.guest || author.photoUrl));

  return (
    <section className="mt-8 rounded-lg border border-gray-200 bg-gray-50 px-4 py-4 sm:px-5">
      <h2 className="mb-4 text-base font-bold text-gray-900">{heading}</h2>
      <div className="flex flex-col items-start gap-4 sm:flex-row">
        {showPhoto && author ? (
          isOptimizableImageSrc(author.photoUrl) ? (
            <Image
              src={author.photoUrl}
              alt={author.photoAlt}
              width={80}
              height={80}
              sizes="80px"
              quality={70}
              loading="lazy"
              className="h-20 w-20 shrink-0 rounded-full object-cover"
            />
          ) : (
            <img
              src={author.photoUrl}
              alt={author.photoAlt}
              width={80}
              height={80}
              loading="lazy"
              className="h-20 w-20 shrink-0 rounded-full object-cover"
            />
          )
        ) : (
          <div
            aria-hidden="true"
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gray-200 text-xl font-semibold text-gray-800"
          >
            {authorInitials(author?.name || fallback?.name || "")}
          </div>
        )}
        <div className="min-w-0 text-sm leading-relaxed text-gray-700">
          {author?.guest ? (
            <>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-500">
                {isHindi ? "अतिथि योगदानकर्ता" : "Guest contributor"}
              </p>
              <p className="font-semibold text-gray-900">{author.name}</p>
              <p className="mb-2 text-gray-600">{formatAuthorRole(author)}</p>
              <p>{author.bio}</p>
              <AuthorProfileLinks links={author.sameAs} className="mt-2" />
              {moreFromHref ? (
                <p className="mt-2">
                  <a
                    href={moreFromHref}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {isHindi
                      ? `${author.name} की सभी खबरें`
                      : `More from ${author.name}`}
                  </a>
                </p>
              ) : null}
            </>
          ) : author ? (
            <>
              <p className="font-semibold text-gray-900">{author.name}</p>
              <p className="mb-2 text-gray-600">
                {formatAuthorRole(author)}
              </p>
              <p>{author.bio}</p>
              <AuthorProfileLinks links={author.sameAs} className="mt-2" />
            </>
          ) : (
            <>
              <p className="font-semibold text-gray-900">{fallback?.name}</p>
              <p className="mt-1">
                {isHindi
                  ? hindiFallbackLine(fallback as AuthorFallback)
                  : englishFallbackLine(fallback as AuthorFallback)}
              </p>
              <p className="mt-2">
                <a
                  href={fallback?.href}
                  className="font-medium text-blue-600 hover:underline"
                >
                  {isHindi
                    ? `${fallback?.name} की सभी खबरें`
                    : `More from ${fallback?.name}`}
                </a>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
