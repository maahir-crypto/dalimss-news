/**
 * List featured images from the last 30 days that are not 16:9, or that
 * still have baked-in letterbox bars, and optionally re-normalise them.
 *
 * Dry-run by default. This script is not part of CI or the production build.
 *
 *   npx tsx scripts/backfill-16x9.ts
 *   npm run backfill:16x9
 *   npx tsx scripts/backfill-16x9.ts --apply
 */
import { Prisma, PrismaClient } from "@prisma/client";
import {
  FeaturedImageError,
  ensureFeaturedImageUrl,
  featuredImageNeedsBackfill,
  fetchImageBuffer,
  readFeaturedImageGeometry,
} from "../lib/featuredImage";
import {
  FEATURED_IMAGE_HEIGHT,
  FEATURED_IMAGE_WIDTH,
} from "../lib/featuredImageSize";

const DAYS = 30;
const READ_BATCH = 100;

type Row = {
  id: number;
  slug: string;
  mediaUrl: string | null;
  mediaItems: Prisma.JsonValue | null;
};

function rewriteItems(
  items: Prisma.JsonValue | null,
  from: string,
  to: string
): Prisma.InputJsonValue | undefined {
  if (!Array.isArray(items)) return undefined;
  let changed = false;
  const next = items.map((item) => {
    if (
      item &&
      typeof item === "object" &&
      !Array.isArray(item) &&
      "url" in item &&
      (item as { url?: unknown }).url === from
    ) {
      changed = true;
      return { ...item, url: to };
    }
    return item;
  });
  return changed ? (next as Prisma.InputJsonValue) : undefined;
}

async function main() {
  if (process.env.CI) {
    console.log("scripts/backfill-16x9.ts is not run in CI.");
    return;
  }
  const apply = process.argv.includes("--apply");
  if (apply && process.env.VERCEL) {
    console.error("Refusing to apply the 16:9 backfill on Vercel.");
    process.exitCode = 1;
    return;
  }

  const since = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000);
  const prisma = new PrismaClient();
  const rows: Row[] = [];
  let cursor: number | undefined;
  try {
    for (;;) {
      const batch = await prisma.article.findMany({
        take: READ_BATCH,
        ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
        where: {
          createdAt: { gte: since },
          mediaUrl: { not: null },
          OR: [{ mediaType: null }, { mediaType: { not: "video" } }],
        },
        orderBy: { id: "asc" },
        select: { id: true, slug: true, mediaUrl: true, mediaItems: true },
      });
      if (batch.length === 0) break;
      rows.push(...batch);
      cursor = batch[batch.length - 1].id;
    }

    console.log(
      `${apply ? "Applying" : "Dry run"}: ${rows.length} image stories since ${since.toISOString().slice(0, 10)}.`
    );
    let needs = 0;
    let updated = 0;
    let failed = 0;

    for (const row of rows) {
      if (!row.mediaUrl) continue;
      try {
        const geometry = await readFeaturedImageGeometry(await fetchImageBuffer(row.mediaUrl));
        if (!featuredImageNeedsBackfill(geometry)) continue;
        needs += 1;
        const label = `${geometry.width}x${geometry.height}${geometry.letterboxed ? " letterbox" : ""} -> ${FEATURED_IMAGE_WIDTH}x${FEATURED_IMAGE_HEIGHT}`;
        console.log(`${row.id}\t${row.slug}\t${label}`);
        if (!apply) continue;
        const stored = await ensureFeaturedImageUrl(row.mediaUrl);
        const mediaItems = rewriteItems(row.mediaItems, row.mediaUrl, stored.url);
        await prisma.article.update({
          where: { id: row.id },
          data: {
            mediaUrl: stored.url,
            imageWidth: FEATURED_IMAGE_WIDTH,
            imageHeight: FEATURED_IMAGE_HEIGHT,
            ...(mediaItems ? { mediaItems } : {}),
          },
        });
        updated += 1;
      } catch (error) {
        failed += 1;
        const message = error instanceof FeaturedImageError ? error.message : (error as Error).message;
        console.error(`${row.id}\t${row.slug}\tFAILED\t${message}`);
      }
    }

    console.log(
      apply
        ? `Done. ${needs} needed a new crop, ${updated} updated, ${failed} failed.`
        : `Done. ${needs} would be re-cropped to ${FEATURED_IMAGE_WIDTH}x${FEATURED_IMAGE_HEIGHT}, ${failed} could not be read. Pass --apply to write.`
    );
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
