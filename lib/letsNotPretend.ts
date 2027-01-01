export const LETS_NOT_PRETEND_SHOW = "Let's Not Pretend";

export const FABA_FILMS_SERIES_URL =
  "https://www.fabafilms.com/shows/lets-not-pretend";

export const CGP_SPOTLIGHT_SERIES_URL =
  "https://www.cgpspotlight.com/series/let-s-not-pretend";

export const JUST_VIBIN_MEDIA_SERIES_URL =
  "https://justvibinmedia.lightcast.com/content/sc_60499_31155";

export const LETS_NOT_PRETEND_VERSUS_EPISODES = [
  { number: 1, url: "https://versusmedia.com/episodes/1250393413" },
  { number: 2, url: "https://versusmedia.com/episodes/1252765188" },
  { number: 3, url: "https://versusmedia.com/episodes/1252765165" },
  { number: 4, url: "https://versusmedia.com/episodes/1250179843" },
  { number: 5, url: "https://versusmedia.com/episodes/1252765154" },
  { number: 6, url: "https://versusmedia.com/episodes/1252765176" },
] as const;

const NORMALIZED_SHOW_NAME = "let's not pretend";

const GENERIC_CATALOG_SHOW_NAMES = new Set([
  "dalimss news ott",
  "dalimss news podcasts",
]);

export interface LetsNotPretendEpisodeRef {
  slug?: string | null;
  showName?: string | null;
  title?: string | null;
  episodeNumber?: number | null;
  seasonNumber?: number | null;
  contentType?: string | null;
}

/**
 * Episode 5 is published at this slug with showName left as the catalog
 * default. Its title and episode number are both 5. Checked on the public
 * /ott feed. Other default-show rows are not treated as this series.
 */
const VERIFIED_DEFAULT_SHOW_EPISODE_SLUGS: Readonly<Record<number, string>> = {
  5: "ep-5-w-shivani-kapoor-v2",
};

export function normalizeShowName(showName?: string | null): string {
  return (showName || "")
    .trim()
    .toLowerCase()
    .replace(/\u2019/g, "'");
}

export function isLetsNotPretendShow(showName?: string | null): boolean {
  return normalizeShowName(showName) === NORMALIZED_SHOW_NAME;
}

export function dedupeSameAs(urls: readonly string[]): string[] {
  const seen = new Set<string>();
  const sameAs: string[] = [];
  for (const url of urls) {
    if (!url || seen.has(url)) continue;
    seen.add(url);
    sameAs.push(url);
  }
  return sameAs;
}

export function letsNotPretendSeriesSameAs(
  existing: readonly string[] = []
): string[] {
  return dedupeSameAs([
    ...existing,
    FABA_FILMS_SERIES_URL,
    CGP_SPOTLIGHT_SERIES_URL,
    JUST_VIBIN_MEDIA_SERIES_URL,
  ]);
}

function versusMediaUrlForNumber(episodeNumber?: number | null): string | null {
  if (typeof episodeNumber !== "number" || !Number.isInteger(episodeNumber)) {
    return null;
  }
  const match = LETS_NOT_PRETEND_VERSUS_EPISODES.find(
    (episode) => episode.number === episodeNumber
  );
  return match?.url ?? null;
}

function titleEpisodeNumber(title?: string | null): number | null {
  const match = (title || "").trim().match(/^episode\s+(\d+)\b/i);
  if (!match) return null;
  const number = Number(match[1]);
  return Number.isInteger(number) ? number : null;
}

function isVerifiedDefaultShowEpisode(
  episode: LetsNotPretendEpisodeRef
): boolean {
  if (typeof episode.episodeNumber !== "number") return false;
  const slug = VERIFIED_DEFAULT_SHOW_EPISODE_SLUGS[episode.episodeNumber];
  if (!slug || episode.slug !== slug) return false;
  return GENERIC_CATALOG_SHOW_NAMES.has(normalizeShowName(episode.showName));
}

/**
 * VersusMedia URL for one Dalimss OTT episode page.
 *
 * Mapped by episode number 1 to 6 when the show name is Let's Not Pretend.
 * Episode 5 is the one published row whose show name is still the catalog
 * default; it matches only at its verified slug. Season 2 or later is left
 * unlinked so those episode numbers cannot reuse these URLs. Trailers and
 * other non-episode types are left unlinked.
 */
export function letsNotPretendVersusMediaUrl(
  episode: LetsNotPretendEpisodeRef
): string | null {
  if (episode.contentType && episode.contentType !== "episode") return null;
  if (episode.seasonNumber != null && episode.seasonNumber !== 1) return null;

  const url = versusMediaUrlForNumber(episode.episodeNumber);
  if (!url) return null;
  if (isLetsNotPretendShow(episode.showName)) return url;
  if (!isVerifiedDefaultShowEpisode(episode)) return null;
  if (titleEpisodeNumber(episode.title) !== episode.episodeNumber) return null;
  return url;
}
