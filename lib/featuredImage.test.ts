import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import {
  detectLetterbox,
  featuredImageNeedsBackfill,
  leadMediaUnchanged,
  normalizeFeaturedImage,
} from "./featuredImage";
import {
  FEATURED_IMAGE_HEIGHT,
  FEATURED_IMAGE_WIDTH,
  featuredImageIsSixteenByNine,
  smallFeaturedImageWarning,
} from "./featuredImageSize";

type Rgb = { r: number; g: number; b: number };

async function solid(width: number, height: number, color: Rgb): Promise<Buffer> {
  return sharp({
    create: { width, height, channels: 3, background: color },
  })
    .png()
    .toBuffer();
}

async function sample(buffer: Buffer) {
  const { data, info } = await sharp(buffer).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const pixel = (x: number, y: number) => {
    const index = (y * info.width + x) * info.channels;
    return [data[index], data[index + 1], data[index + 2]] as const;
  };
  return {
    width: info.width,
    height: info.height,
    topLeft: pixel(2, 2),
    topRight: pixel(info.width - 3, 2),
    bottomLeft: pixel(2, info.height - 3),
    bottomRight: pixel(info.width - 3, info.height - 3),
    center: pixel(Math.floor(info.width / 2), Math.floor(info.height / 2)),
  };
}

function near(pixel: readonly number[], color: Rgb, slack = 18) {
  assert.ok(Math.abs(pixel[0] - color.r) <= slack, `r ${pixel[0]} vs ${color.r}`);
  assert.ok(Math.abs(pixel[1] - color.g) <= slack, `g ${pixel[1]} vs ${color.g}`);
  assert.ok(Math.abs(pixel[2] - color.b) <= slack, `b ${pixel[2]} vs ${color.b}`);
}

const blue: Rgb = { r: 20, g: 90, b: 210 };
const red: Rgb = { r: 210, g: 30, b: 40 };
const green: Rgb = { r: 20, g: 160, b: 70 };
const black: Rgb = { r: 0, g: 0, b: 0 };

test("16:9 ratio helper", () => {
  assert.equal(featuredImageIsSixteenByNine(1600, 900), true);
  assert.equal(featuredImageIsSixteenByNine(1920, 1080), true);
  assert.equal(featuredImageIsSixteenByNine(1080, 1350), false);
  assert.equal(featuredImageIsSixteenByNine(1200, 630), false);
  assert.equal(
    featuredImageNeedsBackfill({
      width: 1920,
      height: 1080,
      sixteenByNine: true,
      letterboxed: true,
    }),
    true
  );
  assert.equal(
    featuredImageNeedsBackfill({
      width: 1920,
      height: 1080,
      sixteenByNine: true,
      letterboxed: false,
    }),
    false
  );
});

test("4:5 Instagram still cover-crops to 1600x900", async () => {
  const before = { width: 1080, height: 1350 };
  const result = await normalizeFeaturedImage(await solid(before.width, before.height, blue));
  const pixels = await sample(result.buffer);
  assert.equal(result.sourceWidth, before.width);
  assert.equal(result.sourceHeight, before.height);
  assert.equal(pixels.width, FEATURED_IMAGE_WIDTH);
  assert.equal(pixels.height, FEATURED_IMAGE_HEIGHT);
  assert.equal(result.resizedOnly, false);
  assert.equal(result.trimmed, false);
  assert.deepEqual(result.warnings, [smallFeaturedImageWarning(1080)]);
  near(pixels.topLeft, blue);
  near(pixels.topRight, blue);
  near(pixels.bottomLeft, blue);
  near(pixels.bottomRight, blue);
  console.log(`4:5 Instagram still ${before.width}x${before.height} -> ${pixels.width}x${pixels.height}`);
});

test("1:1 image cover-crops to 1600x900", async () => {
  const before = { width: 1080, height: 1080 };
  const result = await normalizeFeaturedImage(await solid(before.width, before.height, red));
  const pixels = await sample(result.buffer);
  assert.equal(pixels.width, 1600);
  assert.equal(pixels.height, 900);
  assert.equal(result.resizedOnly, false);
  assert.deepEqual(result.warnings, [smallFeaturedImageWarning(1080)]);
  near(pixels.topLeft, red);
  near(pixels.center, red);
  near(pixels.bottomRight, red);
  console.log(`1:1 ${before.width}x${before.height} -> ${pixels.width}x${pixels.height}`);
});

test("9:16 Reel frame cover-crops to 1600x900", async () => {
  const before = { width: 1080, height: 1920 };
  const result = await normalizeFeaturedImage(await solid(before.width, before.height, green));
  const pixels = await sample(result.buffer);
  assert.equal(pixels.width, 1600);
  assert.equal(pixels.height, 900);
  assert.equal(result.resizedOnly, false);
  assert.deepEqual(result.warnings, [smallFeaturedImageWarning(1080)]);
  near(pixels.topLeft, green);
  near(pixels.bottomRight, green);
  console.log(`9:16 Reel ${before.width}x${before.height} -> ${pixels.width}x${pixels.height}`);
});

test("letterboxed 16:9 drops black bars before the cover crop", async () => {
  const content = await solid(1920, 840, red);
  const letterboxed = await sharp(content)
    .extend({ top: 120, bottom: 120, background: black })
    .png()
    .toBuffer();
  const meta = await sharp(letterboxed).metadata();
  assert.equal(meta.width, 1920);
  assert.equal(meta.height, 1080);
  const result = await normalizeFeaturedImage(letterboxed);
  const pixels = await sample(result.buffer);
  assert.equal(result.trimmed, true);
  assert.equal(result.contentWidth, 1920);
  assert.equal(result.contentHeight, 840);
  assert.equal(result.resizedOnly, false);
  assert.equal(pixels.width, 1600);
  assert.equal(pixels.height, 900);
  assert.deepEqual(result.warnings, []);
  near(pixels.topLeft, red);
  near(pixels.topRight, red);
  near(pixels.bottomLeft, red);
  near(pixels.bottomRight, red);
  console.log(
    `letterboxed 16:9 ${meta.width}x${meta.height} (bars trimmed to ${result.contentWidth}x${result.contentHeight}) -> ${pixels.width}x${pixels.height}`
  );
});

test("white bars above 4% are trimmed", async () => {
  const content = await solid(1600, 826, blue);
  const whiteBars = await sharp(content)
    .extend({ top: 37, bottom: 37, background: { r: 255, g: 255, b: 255 } })
    .png()
    .toBuffer();
  const result = await normalizeFeaturedImage(whiteBars);
  const pixels = await sample(result.buffer);
  assert.equal(result.trimmed, true);
  assert.equal(result.sourceWidth, 1600);
  assert.equal(result.sourceHeight, 900);
  near(pixels.topLeft, blue);
  near(pixels.bottomRight, blue);
});

test("bars at exactly 4% stay, because the cutoff is strict", async () => {
  const thin = await sharp(await solid(1600, 828, blue))
    .extend({ top: 36, bottom: 36, background: black })
    .png()
    .toBuffer();
  const meta = await sharp(thin).metadata();
  assert.equal(meta.height, 900);
  const bands = await detectLetterbox(thin, 1600, 900);
  assert.equal(bands.top, 0);
  assert.equal(bands.bottom, 0);
  const result = await normalizeFeaturedImage(thin);
  assert.equal(result.trimmed, false);
  assert.equal(result.resizedOnly, true);
  const pixels = await sample(result.buffer);
  near(pixels.topLeft, black, 8);
  near(pixels.center, blue);
});

test("a source already within 1% of 16:9 is resized, not cropped", async () => {
  const wide = await sharp({
    create: { width: 1920, height: 1070, channels: 3, background: blue },
  })
    .composite([
      {
        input: await solid(8, 1070, red),
        left: 0,
        top: 0,
      },
    ])
    .png()
    .toBuffer();
  const meta = await sharp(wide).metadata();
  assert.equal(meta.width, 1920);
  assert.equal(meta.height, 1070);
  assert.equal(featuredImageIsSixteenByNine(1920, 1070), true);
  const result = await normalizeFeaturedImage(wide);
  assert.equal(result.resizedOnly, true);
  assert.equal(result.trimmed, false);
  const pixels = await sample(result.buffer);
  assert.equal(pixels.width, 1600);
  assert.equal(pixels.height, 900);
  near(pixels.topLeft, red);
  near(pixels.topRight, blue);
  console.log(`already 16:9 within 1% ${meta.width}x${meta.height} -> ${pixels.width}x${pixels.height} resize only`);
});

test("a file that is not an image is rejected", async () => {
  await assert.rejects(
    () => normalizeFeaturedImage(Buffer.from("not-an-image")),
    /Could not read the featured image/
  );
});

test("metadata-only edits keep the stored lead image", () => {
  const existing = "https://example.public.blob.vercel-storage.com/lead-1200x675.jpg";
  assert.equal(
    leadMediaUnchanged({
      existingUrl: existing,
      existingType: "image",
      nextUrl: existing,
      nextType: "image",
    }),
    true
  );
  assert.equal(
    leadMediaUnchanged({
      existingUrl: existing,
      existingType: "image",
      nextUrl: "",
      nextType: "image",
    }),
    true
  );
  assert.equal(
    leadMediaUnchanged({
      existingUrl: existing,
      existingType: "image",
      nextUrl: "https://example.public.blob.vercel-storage.com/new-lead.jpg",
      nextType: "image",
    }),
    false
  );
});
