/**
 * Media storage that uses R2 on Cloudflare and Vercel Blob on Vercel.
 * Public URLs on R2 come from MEDIA_PUBLIC_BASE_URL
 * (default https://media.dalimss.news).
 */

export type StoredMedia = {
  url: string;
  pathname: string;
  contentType?: string;
};

type PutMediaOptions = {
  contentType?: string;
  cacheControlMaxAge?: number;
  addRandomSuffix?: boolean;
  allowOverwrite?: boolean;
};

const DEFAULT_MEDIA_PUBLIC_BASE_URL = "https://media.dalimss.news";
const DEFAULT_CACHE_MAX_AGE = 31 * 24 * 60 * 60;

export function mediaPublicBaseUrl(): string {
  const raw = (process.env.MEDIA_PUBLIC_BASE_URL || DEFAULT_MEDIA_PUBLIC_BASE_URL).trim();
  return raw.replace(/\/+$/, "") || DEFAULT_MEDIA_PUBLIC_BASE_URL;
}

export function mediaPublicHostname(): string {
  try {
    return new URL(mediaPublicBaseUrl()).hostname;
  } catch {
    return "media.dalimss.news";
  }
}

export function usesR2Media(): boolean {
  return process.env.MEDIA_STORAGE === "r2";
}

function withRandomSuffix(pathname: string): string {
  const suffix = Math.random().toString(36).slice(2, 10);
  const dot = pathname.lastIndexOf(".");
  if (dot <= pathname.lastIndexOf("/")) return `${pathname}-${suffix}`;
  return `${pathname.slice(0, dot)}-${suffix}${pathname.slice(dot)}`;
}

async function getMediaBucket(): Promise<R2Bucket | null> {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const env = getCloudflareContext().env as CloudflareEnv & { MEDIA?: R2Bucket };
    return env.MEDIA ?? null;
  } catch {
    return null;
  }
}

function r2PublicUrl(pathname: string): string {
  return `${mediaPublicBaseUrl()}/${pathname.replace(/^\/+/, "")}`;
}

export function mediaPathnameFromUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === mediaPublicHostname()) {
      return decodeURIComponent(parsed.pathname.replace(/^\/+/, ""));
    }
    if (parsed.hostname.endsWith(".blob.vercel-storage.com") || parsed.hostname.endsWith(".public.blob.vercel-storage.com")) {
      return decodeURIComponent(parsed.pathname.replace(/^\/+/, ""));
    }
    return null;
  } catch {
    return null;
  }
}

export function isManagedMediaUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return (
      host === mediaPublicHostname() ||
      host.endsWith(".blob.vercel-storage.com") ||
      host.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export async function putMedia(
  pathname: string,
  body: Buffer | Uint8Array | ArrayBuffer | Blob,
  options: PutMediaOptions = {}
): Promise<StoredMedia> {
  const key = options.addRandomSuffix ? withRandomSuffix(pathname) : pathname;
  const cacheControlMaxAge = options.cacheControlMaxAge ?? DEFAULT_CACHE_MAX_AGE;

  if (usesR2Media()) {
    const bucket = await getMediaBucket();
    if (!bucket) {
      throw new Error("R2 media binding MEDIA is not available");
    }
    const bytes =
      body instanceof Blob
        ? Buffer.from(await body.arrayBuffer())
        : Buffer.from(body as ArrayBuffer);
    await bucket.put(key, bytes, {
      httpMetadata: {
        contentType: options.contentType,
        cacheControl: `public, max-age=${cacheControlMaxAge}`,
      },
    });
    return { url: r2PublicUrl(key), pathname: key, contentType: options.contentType };
  }

  const { put } = await import("@vercel/blob");
  const blob = await put(key, body as Buffer, {
    access: "public",
    contentType: options.contentType,
    addRandomSuffix: false,
    allowOverwrite: options.allowOverwrite,
    cacheControlMaxAge,
  });
  return { url: blob.url, pathname: blob.pathname, contentType: blob.contentType };
}

export async function deleteMedia(urls: string | string[]): Promise<void> {
  const list = Array.isArray(urls) ? urls : [urls];
  if (usesR2Media()) {
    const bucket = await getMediaBucket();
    if (!bucket) return;
    const keys = list
      .map((url) => mediaPathnameFromUrl(url))
      .filter((key): key is string => Boolean(key));
    await Promise.all(keys.map((key) => bucket.delete(key)));
    return;
  }

  const blobUrls = list.filter((url) => {
    try {
      return new URL(url).hostname.endsWith(".blob.vercel-storage.com");
    } catch {
      return false;
    }
  });
  if (blobUrls.length === 0) return;
  const { del } = await import("@vercel/blob");
  await del(blobUrls);
}
