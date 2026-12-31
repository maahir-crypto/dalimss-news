import { putMedia } from "@/lib/mediaStorage";
import { readImageDimensions } from "@/lib/imageSize";
import {
  FEATURED_IMAGE_HEIGHT,
  FEATURED_IMAGE_MIN_WIDTH,
  FEATURED_IMAGE_WIDTH,
  featuredImageIsSixteenByNine,
  smallFeaturedImageWarning,
} from "@/lib/featuredImageSize";

async function loadSharp() {
  if (process.env.SHARP_DISABLED === "1") return null;
  try {
    const mod = await import("sharp");
    return mod.default;
  } catch {
    return null;
  }
}

const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const BAR_MAX_MEAN_BLACK = 22;
const BAR_MIN_MEAN_WHITE = 242;
const BAR_MAX_STDDEV = 10;
/** Bands must be strictly wider than 4% of that side. */
const MIN_BAND_FRACTION = 0.04;

export class FeaturedImageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FeaturedImageError";
  }
}

export type LetterboxBands = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type NormalizedFeaturedImage = {
  buffer: Buffer;
  width: number;
  height: number;
  sourceWidth: number;
  sourceHeight: number;
  contentWidth: number;
  contentHeight: number;
  trimmed: boolean;
  resizedOnly: boolean;
  warnings: string[];
};

type LeadMediaItem = { url: string; type: string };

function isUniformBar(mean: number, stddev: number): boolean {
  if (stddev > BAR_MAX_STDDEV) return false;
  return mean <= BAR_MAX_MEAN_BLACK || mean >= BAR_MIN_MEAN_WHITE;
}

function lineIsBar(
  data: Buffer,
  width: number,
  height: number,
  index: number,
  axis: "row" | "column"
): boolean {
  const count = axis === "row" ? width : height;
  let sum = 0;
  let sumSq = 0;
  for (let i = 0; i < count; i++) {
    const value = axis === "row" ? data[index * width + i] : data[i * width + index];
    sum += value;
    sumSq += value * value;
  }
  const mean = sum / count;
  const variance = Math.max(0, sumSq / count - mean * mean);
  return isUniformBar(mean, Math.sqrt(variance));
}

function leadingBand(isBar: (index: number) => boolean, length: number): number {
  const max = Math.floor(length * 0.49);
  let count = 0;
  while (count < max && isBar(count)) count += 1;
  return count / length > MIN_BAND_FRACTION ? count : 0;
}

function trailingBand(isBar: (index: number) => boolean, length: number): number {
  const max = Math.floor(length * 0.49);
  let count = 0;
  while (count < max && isBar(length - 1 - count)) count += 1;
  return count / length > MIN_BAND_FRACTION ? count : 0;
}

/**
 * Uniform near-black or near-white bars on the outer edges.
 * A band is kept unless it is strictly more than 4% of that dimension.
 */
export async function detectLetterbox(
  input: Buffer,
  width: number,
  height: number
): Promise<LetterboxBands> {
  const none = { top: 0, right: 0, bottom: 0, left: 0 };
  if (width < 2 || height < 2) return none;

  const sharp = await loadSharp();
  if (!sharp) return none;

  const { data, info } = await sharp(input)
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (info.width !== width || info.height !== height || info.channels !== 1) {
    return none;
  }

  const top = leadingBand((index) => lineIsBar(data, width, height, index, "row"), height);
  const bottom = trailingBand((index) => lineIsBar(data, width, height, index, "row"), height);
  const left = leadingBand((index) => lineIsBar(data, width, height, index, "column"), width);
  const right = trailingBand((index) => lineIsBar(data, width, height, index, "column"), width);

  const bands = { top, right, bottom, left };
  if (bands.top + bands.bottom >= height - 1) {
    bands.top = 0;
    bands.bottom = 0;
  }
  if (bands.left + bands.right >= width - 1) {
    bands.left = 0;
    bands.right = 0;
  }
  if (width - bands.left - bands.right < 2 || height - bands.top - bands.bottom < 2) {
    return none;
  }
  return bands;
}

async function encodeCover(input: Buffer): Promise<Buffer> {
  const sharp = await loadSharp();
  if (!sharp) {
    throw new FeaturedImageError("Could not crop the featured image");
  }
  const positions = ["attention", "entropy", "centre"] as const;
  let lastError: unknown;
  for (const position of positions) {
    try {
      return await sharp(input)
        .resize(FEATURED_IMAGE_WIDTH, FEATURED_IMAGE_HEIGHT, {
          fit: "cover",
          position,
        })
        .jpeg({ quality: 85, mozjpeg: true })
        .toBuffer();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new FeaturedImageError("Could not crop the featured image");
}

async function encodeResize(input: Buffer): Promise<Buffer> {
  const sharp = await loadSharp();
  if (!sharp) {
    throw new FeaturedImageError("Could not crop the featured image");
  }
  return sharp(input)
    .resize(FEATURED_IMAGE_WIDTH, FEATURED_IMAGE_HEIGHT, { fit: "fill" })
    .jpeg({ quality: 85, mozjpeg: true })
    .toBuffer();
}

/**
 * Cover-crop to exactly 1600×900. Letterbox bars are cut first.
 * A source already within 1% of 16:9 is only resized. Nothing is padded.
 */
export async function normalizeFeaturedImage(input: Buffer): Promise<NormalizedFeaturedImage> {
  const sharp = await loadSharp();
  if (!sharp) {
    const size = readImageDimensions(input);
    if (!size || size.width < 2 || size.height < 2) {
      throw new FeaturedImageError("Could not read the featured image");
    }
    if (!featuredImageIsSixteenByNine(size.width, size.height)) {
      throw new FeaturedImageError("Featured image must be 16:9");
    }
    const warnings: string[] = [];
    if (size.width < FEATURED_IMAGE_MIN_WIDTH) {
      warnings.push(smallFeaturedImageWarning(size.width));
    }
    return {
      buffer: input,
      width: size.width,
      height: size.height,
      sourceWidth: size.width,
      sourceHeight: size.height,
      contentWidth: size.width,
      contentHeight: size.height,
      trimmed: false,
      resizedOnly: true,
      warnings,
    };
  }

  let oriented: Buffer;
  try {
    oriented = await sharp(input, { failOn: "none", animated: false, pages: 1 })
      .rotate()
      .flatten({ background: "#ffffff" })
      .toBuffer();
  } catch {
    throw new FeaturedImageError("Could not read the featured image");
  }

  const meta = await sharp(oriented).metadata();
  const sourceWidth = meta.width || 0;
  const sourceHeight = meta.height || 0;
  if (sourceWidth < 2 || sourceHeight < 2) {
    throw new FeaturedImageError("Could not read the featured image");
  }

  const bands = await detectLetterbox(oriented, sourceWidth, sourceHeight);
  const trimmed = bands.top + bands.right + bands.bottom + bands.left > 0;
  let working = oriented;
  let contentWidth = sourceWidth;
  let contentHeight = sourceHeight;
  if (trimmed) {
    contentWidth = sourceWidth - bands.left - bands.right;
    contentHeight = sourceHeight - bands.top - bands.bottom;
    working = await sharp(oriented)
      .extract({
        left: bands.left,
        top: bands.top,
        width: contentWidth,
        height: contentHeight,
      })
      .toBuffer();
  }

  const resizedOnly = featuredImageIsSixteenByNine(contentWidth, contentHeight);
  let buffer: Buffer;
  try {
    buffer = resizedOnly ? await encodeResize(working) : await encodeCover(working);
  } catch {
    throw new FeaturedImageError("Could not crop the featured image");
  }

  const warnings: string[] = [];
  const usableWidth = Math.min(sourceWidth, contentWidth);
  if (usableWidth < FEATURED_IMAGE_MIN_WIDTH) {
    warnings.push(smallFeaturedImageWarning(usableWidth));
  }

  return {
    buffer,
    width: FEATURED_IMAGE_WIDTH,
    height: FEATURED_IMAGE_HEIGHT,
    sourceWidth,
    sourceHeight,
    contentWidth,
    contentHeight,
    trimmed,
    resizedOnly,
    warnings,
  };
}

function isBlockedHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host === "metadata.google.internal" ||
    host === "::1"
  ) {
    return true;
  }
  const match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!match) return false;
  const parts = match.slice(1).map(Number);
  if (parts.some((part) => part > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  return false;
}

export async function fetchImageBuffer(url: string): Promise<Buffer> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new FeaturedImageError("Featured image URL is invalid");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new FeaturedImageError("Featured image URL must be HTTP(S)");
  }
  if (isBlockedHost(parsed.hostname)) {
    throw new FeaturedImageError("Featured image URL is not allowed");
  }

  let response: Response;
  try {
    response = await fetch(parsed, {
      redirect: "follow",
      signal: AbortSignal.timeout(20_000),
      headers: { Accept: "image/*" },
    });
  } catch {
    throw new FeaturedImageError("Could not download the featured image");
  }
  if (response.url) {
    try {
      const finalHost = new URL(response.url).hostname;
      if (isBlockedHost(finalHost)) {
        throw new FeaturedImageError("Featured image URL is not allowed");
      }
    } catch (error) {
      if (error instanceof FeaturedImageError) throw error;
    }
  }
  if (!response.ok) {
    throw new FeaturedImageError(`Could not download the featured image (HTTP ${response.status})`);
  }
  const type = response.headers.get("content-type") || "";
  if (type.startsWith("video/")) {
    throw new FeaturedImageError("Featured image URL points at a video");
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) {
    throw new FeaturedImageError("Featured image is empty or too large");
  }
  return bytes;
}

export async function uploadFeaturedImageBuffer(buffer: Buffer): Promise<string> {
  try {
    const stored = await putMedia(
      `dalimss-news/articles/image/${Date.now()}-1600x900.jpg`,
      buffer,
      {
        contentType: "image/jpeg",
        addRandomSuffix: true,
        cacheControlMaxAge: 31 * 24 * 60 * 60,
      }
    );
    return stored.url;
  } catch {
    throw new FeaturedImageError("Could not store the featured image");
  }
}

export async function ensureFeaturedImageUrl(url: string): Promise<{
  url: string;
  warnings: string[];
  width: number;
  height: number;
}> {
  const input = await fetchImageBuffer(url);
  const normalized = await normalizeFeaturedImage(input);
  if (
    normalized.sourceWidth === FEATURED_IMAGE_WIDTH &&
    normalized.sourceHeight === FEATURED_IMAGE_HEIGHT &&
    !normalized.trimmed
  ) {
    return {
      url,
      warnings: normalized.warnings,
      width: FEATURED_IMAGE_WIDTH,
      height: FEATURED_IMAGE_HEIGHT,
    };
  }
  return {
    url: await uploadFeaturedImageBuffer(normalized.buffer),
    warnings: normalized.warnings,
    width: FEATURED_IMAGE_WIDTH,
    height: FEATURED_IMAGE_HEIGHT,
  };
}

function isVideoUrl(url: string, mediaType?: string | null): boolean {
  if (mediaType === "video") return true;
  return /\.(mp4|mov|webm|m4v|m3u8)(\?|#|$)/i.test(url) || /youtube\.com|youtu\.be/i.test(url);
}

function normalizedMediaUrl(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function mediaItemsSignature(value: unknown): string {
  if (!Array.isArray(value)) return "";
  return JSON.stringify(
    value.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const record = item as { url?: unknown; type?: unknown };
      const url = normalizedMediaUrl(record.url);
      if (!url) return [];
      return [{ url, type: record.type === "video" ? "video" : "image" }];
    })
  );
}

/**
 * True when an article edit keeps the stored lead image.
 * Metadata-only saves must not re-download or recrop older 1200x675 files.
 */
export function leadMediaUnchanged(input: {
  existingUrl?: string | null;
  existingType?: string | null;
  existingItems?: unknown;
  nextUrl?: string | null;
  nextType?: string | null;
  nextItems?: unknown;
}): boolean {
  const existingUrl = normalizedMediaUrl(input.existingUrl);
  const nextUrl = normalizedMediaUrl(input.nextUrl);
  if (nextUrl && nextUrl !== existingUrl) return false;
  const nextType =
    typeof input.nextType === "string" && input.nextType.trim()
      ? input.nextType.trim()
      : "";
  const existingType = (input.existingType || "").trim();
  if (nextType && existingType && nextType !== existingType) return false;
  if (input.nextItems !== undefined && input.nextItems !== null) {
    if (mediaItemsSignature(input.nextItems) !== mediaItemsSignature(input.existingItems)) {
      return false;
    }
  }
  return true;
}

/**
 * Normalise the lead image and any image entries in mediaItems.
 * Videos are left untouched. The same URL is processed once.
 */
export async function normalizeLeadMedia(input: {
  mediaUrl?: string | null;
  mediaType?: string | null;
  mediaItems?: unknown;
}): Promise<{
  mediaUrl: string | null;
  mediaType: string | null;
  mediaItems: LeadMediaItem[] | undefined;
  imageWidth: number | null;
  imageHeight: number | null;
  imageWarnings: string[];
}> {
  const mediaType = input.mediaType ?? null;
  const cache = new Map<string, { url: string; warnings: string[] }>();

  async function normalizeUrl(url: string): Promise<string> {
    const cached = cache.get(url);
    if (cached) return cached.url;
    const result = await ensureFeaturedImageUrl(url);
    cache.set(url, { url: result.url, warnings: result.warnings });
    return result.url;
  }

  const rawUrl = typeof input.mediaUrl === "string" ? input.mediaUrl.trim() : "";
  let mediaUrl: string | null = rawUrl || null;
  let imageWidth: number | null = null;
  let imageHeight: number | null = null;
  if (mediaUrl && !isVideoUrl(mediaUrl, mediaType)) {
    mediaUrl = await normalizeUrl(mediaUrl);
    imageWidth = FEATURED_IMAGE_WIDTH;
    imageHeight = FEATURED_IMAGE_HEIGHT;
  }

  let mediaItems: LeadMediaItem[] | undefined;
  if (Array.isArray(input.mediaItems)) {
    mediaItems = [];
    for (const item of input.mediaItems) {
      if (!item || typeof item !== "object") continue;
      const record = item as { url?: unknown; type?: unknown };
      const url = typeof record.url === "string" ? record.url.trim() : "";
      if (!url) continue;
      const type = record.type === "video" ? "video" : "image";
      if (type === "video" || isVideoUrl(url, type)) {
        mediaItems.push({ url, type: "video" });
        continue;
      }
      mediaItems.push({ url: await normalizeUrl(url), type: "image" });
    }
  }

  const imageWarnings: string[] = [];
  cache.forEach((entry) => {
    entry.warnings.forEach((warning) => {
      if (!imageWarnings.includes(warning)) imageWarnings.push(warning);
    });
  });
  return { mediaUrl, mediaType, mediaItems, imageWidth, imageHeight, imageWarnings };
}

export type FeaturedGeometry = {
  width: number;
  height: number;
  sixteenByNine: boolean;
  letterboxed: boolean;
};

/** Used by the backfill script to decide whether a stored file needs a new crop. */
export async function readFeaturedImageGeometry(input: Buffer): Promise<FeaturedGeometry> {
  const sharp = await loadSharp();
  if (!sharp) {
    const size = readImageDimensions(input);
    const width = size?.width || 0;
    const height = size?.height || 0;
    return {
      width,
      height,
      sixteenByNine: featuredImageIsSixteenByNine(width, height),
      letterboxed: false,
    };
  }
  const oriented = await sharp(input, { failOn: "none", animated: false, pages: 1 })
    .rotate()
    .flatten({ background: "#ffffff" })
    .toBuffer();
  const meta = await sharp(oriented).metadata();
  const width = meta.width || 0;
  const height = meta.height || 0;
  const bands = await detectLetterbox(oriented, width, height);
  const letterboxed = bands.top + bands.right + bands.bottom + bands.left > 0;
  return {
    width,
    height,
    sixteenByNine: featuredImageIsSixteenByNine(width, height),
    letterboxed,
  };
}

export function featuredImageNeedsBackfill(geometry: FeaturedGeometry): boolean {
  return !geometry.sixteenByNine || geometry.letterboxed;
}
