export function articleLinkRel(rel?: string | string[] | null): string {
  const stored = new Set(
    (Array.isArray(rel) ? rel : [rel || ""])
      .join(" ")
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
  );
  return [
    ...["sponsored", "nofollow", "ugc"].filter((token) => stored.has(token)),
    "noopener",
    "noreferrer",
  ].join(" ");
}
