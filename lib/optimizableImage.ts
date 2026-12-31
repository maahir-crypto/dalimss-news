const OPTIMIZABLE_HOSTS = new Set([
  "lh3.googleusercontent.com",
  "picsum.photos",
]);

/** True when next/image can optimize this src with the configured remotePatterns. */
export function isOptimizableImageSrc(src: string): boolean {
  if (!src) return false;
  if (src.startsWith("/") && !src.startsWith("//")) return true;

  try {
    const url = new URL(src);
    if (url.protocol !== "https:") return false;
    if (OPTIMIZABLE_HOSTS.has(url.hostname)) return true;
    if (url.hostname.endsWith(".public.blob.vercel-storage.com")) return true;
    const mediaHost = (() => {
      try {
        return new URL(process.env.NEXT_PUBLIC_MEDIA_PUBLIC_BASE_URL || process.env.MEDIA_PUBLIC_BASE_URL || "https://media.dalimss.news").hostname;
      } catch {
        return "media.dalimss.news";
      }
    })();
    return url.hostname === mediaHost;
  } catch {
    return false;
  }
}
