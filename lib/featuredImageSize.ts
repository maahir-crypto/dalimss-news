/** Canonical story featured image. 1600×900 is 16:9 and stays above the 1200×675 floor. */
export const FEATURED_IMAGE_WIDTH = 1600;
export const FEATURED_IMAGE_HEIGHT = 900;
export const FEATURED_IMAGE_MIN_WIDTH = 1200;

const SIXTEEN_BY_NINE = 16 / 9;

/** True when width/height is within 1% of 16:9. */
export function featuredImageIsSixteenByNine(width: number, height: number): boolean {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return false;
  }
  return Math.abs(width / height - SIXTEEN_BY_NINE) / SIXTEEN_BY_NINE <= 0.01;
}

export function smallFeaturedImageWarning(width: number): string {
  return `Featured image is ${width}px wide, below the 1200px minimum. It was cover-cropped and upscaled to 1600x900.`;
}
