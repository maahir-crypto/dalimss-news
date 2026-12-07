import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";
import { expandAuthorLookupNames, splitAuthorByline } from "@/lib/guestAuthor";
import { authorSlug, canonicalAuthorName } from "@/lib/seo";

interface ArticleIdRow {
  id: number | bigint;
}

/** Lower case, trimmed, single spaces. Same key the SQL byline expression produces. */
export function normalizedAuthorMatchKeys(variants: string[]): string[] {
  return Array.from(
    new Set(
      variants
        .map((variant) => variant.trim().replace(/\s+/g, " ").toLowerCase())
        .filter((variant) => variant.length > 0)
    )
  );
}

const AUTHOR_KEY = Prisma.sql`lower(btrim(regexp_replace(coalesce("customAuthor", ''), '[[:space:]]+', ' ', 'g')))`;

function likePrefix(name: string): string {
  return `${name.replace(/[%_\\]/g, "\\$&")},%`;
}

/**
 * Match a stored byline exactly, or a guest byline that starts with the
 * person's name and a comma. Stored bylines are not modified.
 */
export function authorMatchCondition(variants: string[]): Prisma.Sql | null {
  const keys = normalizedAuthorMatchKeys(expandAuthorLookupNames(variants));
  if (keys.length === 0) return null;

  const exact = Prisma.sql`${AUTHOR_KEY} IN (${Prisma.join(keys)})`;
  const prefixes = keys
    .filter((key) => !key.includes(","))
    .map((key) => likePrefix(key));
  if (prefixes.length === 0) return exact;

  const likes = Prisma.join(
    prefixes.map((prefix) => Prisma.sql`${AUTHOR_KEY} LIKE ${prefix}`),
    " OR "
  );
  return Prisma.sql`(${exact} OR ${likes})`;
}

/**
 * Article ids whose byline matches any variant after case and whitespace
 * normalisation. A guest comma byline also matches the person's name.
 * Stored bylines are not modified.
 */
export async function articleIdsForAuthorVariants(
  variants: string[]
): Promise<number[]> {
  const where = authorMatchCondition(variants);
  if (!where) return [];

  const rows = await prisma.$queryRaw<ArticleIdRow[]>(Prisma.sql`
    SELECT id
    FROM "Article"
    WHERE ${where}
  `);

  return rows
    .map((row) => Number(row.id))
    .filter((id) => Number.isInteger(id));
}

/**
 * Author page for a guest byline whose public slug dropped the comma, so
 * "name-title-school" can redirect to "name".
 */
export async function findGuestAuthorBySlug(
  slug: string
): Promise<{ name: string; slug: string; byline: string } | null> {
  const wanted = slug.trim().toLowerCase();
  if (!wanted) return null;

  const rows = await prisma.$queryRaw<{ customAuthor: string | null }[]>(
    Prisma.sql`
      SELECT DISTINCT "customAuthor"
      FROM "Article"
      WHERE position(',' in "customAuthor") > 0
    `
  );

  for (const row of rows) {
    const stored = canonicalAuthorName(row.customAuthor || "");
    if (!stored) continue;
    const split = splitAuthorByline(stored);
    if (!split.split || !split.name) continue;
    const cleanSlug = authorSlug(split.name);
    const longSlug = authorSlug(stored);
    const rawSlug = authorSlug(row.customAuthor || "");
    if (wanted !== cleanSlug && wanted !== longSlug && wanted !== rawSlug) {
      continue;
    }
    if (!cleanSlug) continue;
    return { name: split.name, slug: cleanSlug, byline: stored };
  }

  return null;
}
