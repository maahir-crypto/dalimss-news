/**
 * Compact "today" list for the Varanasi and Gurugram hubs.
 * Times are formatted in Asia/Kolkata so the server HTML is stable.
 */

export const CITY_TODAY_STORY_LIMIT = 5;
/** A story published this many milliseconds ago still counts as today. */
export const CITY_TODAY_WINDOW_MS = 24 * 60 * 60 * 1000;

export type CityTodayStory = {
  slug: string;
  title: string;
  publishedAt: string | Date;
};

export type CityTodayItem = {
  slug: string;
  title: string;
  /** ISO 8601 with the India offset, for the time element's dateTime. */
  dateTime: string;
  /** Visible clock, for example "29 Nov, 4:25 PM IST". */
  label: string;
};

export type CityTodayBlock = {
  heading: string;
  items: CityTodayItem[];
};

const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function publishedMillis(value: string | Date): number {
  const date = value instanceof Date ? value : new Date(value);
  const ms = date.getTime();
  return Number.isNaN(ms) ? Number.NaN : ms;
}

/**
 * ISO 8601 in India Standard Time, same offset form as toISOWithTZ.
 * India has no daylight saving, so a fixed +05:30 offset is exact.
 */
export function cityTodayDateTime(value: string | Date): string {
  const ms = publishedMillis(value);
  if (Number.isNaN(ms)) return "";
  return new Date(ms + INDIA_OFFSET_MS).toISOString().replace("Z", "+05:30");
}

/**
 * "29 Nov, 4:25 PM IST". Parts come from Intl in Asia/Kolkata, then the
 * string is assembled so server and client cannot disagree on connectors.
 */
export function formatCityTodayTime(value: string | Date): string {
  const ms = publishedMillis(value);
  if (Number.isNaN(ms)) return "";

  const parts = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
    calendar: "gregory",
    numberingSystem: "latn",
  }).formatToParts(new Date(ms));

  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") {
      map[part.type] = part.value.replace(/[\u202f\u00a0]/g, " ");
    }
  }

  const day = map.day ? String(Number(map.day)) : "";
  const month = map.month || "";
  const hour = map.hour ? String(Number(map.hour)) : "";
  const minute = (map.minute || "").padStart(2, "0");
  const dayPeriod = (map.dayPeriod || "").toUpperCase();
  if (!day || !month || !hour || minute.length < 2 || !dayPeriod) return "";
  return `${day} ${month}, ${hour}:${minute} ${dayPeriod} IST`;
}

/**
 * True when the publish time is inside the last 24 hours before `now`,
 * including a story published exactly 24 hours earlier.
 * A later clock time is not treated as already published.
 */
export function isCityStoryFromToday(
  publishedAt: string | Date,
  now: string | Date
): boolean {
  const publishedMs = publishedMillis(publishedAt);
  const nowMs = publishedMillis(now);
  if (Number.isNaN(publishedMs) || Number.isNaN(nowMs)) return false;
  const age = nowMs - publishedMs;
  return age >= 0 && age <= CITY_TODAY_WINDOW_MS;
}

export function cityTodayHeading(cityName: string, fresh: boolean): string {
  return fresh ? `Today in ${cityName}` : `Latest from ${cityName}`;
}

/** "Thursday, 10 December 2026" for `now` in Asia/Kolkata. Empty on a bad date. */
export function formatCityTodayDate(now: string | Date): string {
  const ms = publishedMillis(now);
  if (Number.isNaN(ms)) return "";
  const parts = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
    calendar: "gregory",
    numberingSystem: "latn",
  }).formatToParts(new Date(ms));
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== "literal") map[part.type] = part.value;
  }
  if (!map.weekday || !map.day || !map.month || !map.year) return "";
  return `${map.weekday}, ${Number(map.day)} ${map.month} ${map.year}`;
}

/**
 * Newest stories for one city hub.
 * Returns null when nothing qualifies, so the hub renders no section.
 * The heading says "Today" only when one of the chosen stories was
 * published within the last 24 hours of `now`.
 */
export function buildCityTodayBlock(input: {
  cityName: string;
  stories: CityTodayStory[];
  now: string | Date;
  limit?: number;
  /** Opt-in: add the India date to the "Today in" heading. */
  dated?: boolean;
}): CityTodayBlock | null {
  const cityName = input.cityName.trim();
  if (!cityName) return null;
  const limit = input.limit ?? CITY_TODAY_STORY_LIMIT;
  const ranked = input.stories
    .map((story, index) => ({
      story,
      index,
      ms: publishedMillis(story.publishedAt),
    }))
    .filter(
      (row) =>
        row.story.slug.trim() &&
        row.story.title.trim() &&
        !Number.isNaN(row.ms)
    )
    .sort((a, b) => b.ms - a.ms || a.index - b.index)
    .slice(0, limit);

  if (!ranked.length) return null;

  const fresh = ranked.some((row) =>
    isCityStoryFromToday(new Date(row.ms), input.now)
  );

  const dateLabel = fresh && input.dated ? formatCityTodayDate(input.now) : "";
  return {
    heading: dateLabel
      ? `${cityTodayHeading(cityName, fresh)}: ${dateLabel}`
      : cityTodayHeading(cityName, fresh),
    items: ranked.map((row) => ({
      slug: row.story.slug.trim(),
      title: row.story.title.trim(),
      dateTime: cityTodayDateTime(new Date(row.ms)),
      label: formatCityTodayTime(new Date(row.ms)),
    })),
  };
}
