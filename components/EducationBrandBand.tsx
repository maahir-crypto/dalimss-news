import Link from "next/link";
import {
  DNE_BAND_HEIGHT,
  DNE_LOGO_HEIGHT,
  DNE_LOGO_PNG,
  DNE_LOGO_WEBP,
  DNE_LOGO_WIDTH,
  DNE_NAME,
  DNE_PATH,
} from "@/lib/educationBrand";

/**
 * Full-width section band under the site header.
 * Height and the logo box are fixed so the image load does not move the page.
 * The logo is above the fold on education pages, so it is not lazy loaded.
 */
export function EducationBrandBand() {
  return (
    <div className="bg-[#1f1f1f]" style={{ height: DNE_BAND_HEIGHT }}>
      <div
        className="container mx-auto flex h-full items-center px-4 sm:px-6 lg:px-8"
        style={{ height: DNE_BAND_HEIGHT }}
      >
        <Link
          href={DNE_PATH}
          className="inline-flex shrink-0 items-center rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <picture>
            <source srcSet={DNE_LOGO_WEBP} type="image/webp" />
            <img
              src={DNE_LOGO_PNG}
              alt={DNE_NAME}
              width={DNE_LOGO_WIDTH}
              height={DNE_LOGO_HEIGHT}
              style={{ width: DNE_LOGO_WIDTH, height: DNE_LOGO_HEIGHT }}
            />
          </picture>
        </Link>
      </div>
    </div>
  );
}
