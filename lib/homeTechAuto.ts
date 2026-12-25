import { isEvergreenGuide } from "@/lib/isEvergreenGuide";
import { priceHubFamilyFor } from "@/lib/priceHubs";

export type HomeTechAutoFields = {
  slug?: string | null;
  title?: string | null;
  tags?: string | null;
  category?: string | null;
};

const APPLIANCE_GUIDE =
  /\b(ro\b|water purifiers?|purifiers?|bldc|ceiling fans?|chimneys?|air fryers?|washing machines?|refrigerators?|fridges?)\b/i;

const PRICE_OR_SPEC =
  /\b(price|prices|price list|specs?|specification|mrp|from rs)\b/i;

/**
 * Homepage Tech & Auto is for launches, policy and product news.
 * Appliance price and spec guides stay on /prices and category archives.
 */
export function isHomeTechAutoGuide(article: HomeTechAutoFields): boolean {
  const slug = (article.slug || "").toLowerCase();
  const title = article.title || "";
  const hay = `${slug.replace(/-/g, " ")} ${title} ${article.tags || ""}`;

  if (/(?:^|-)price-list(?:-|$)/.test(slug) || /\bprice list\b/i.test(title)) {
    return true;
  }

  const family = priceHubFamilyFor({
    slug: article.slug || "",
    title: article.title || "",
    tags: article.tags,
    category: article.category,
  });
  if (family === "appliances" && (isEvergreenGuide(article) || PRICE_OR_SPEC.test(hay))) {
    return true;
  }

  if (APPLIANCE_GUIDE.test(hay) && (PRICE_OR_SPEC.test(hay) || isEvergreenGuide(article))) {
    return true;
  }

  return false;
}
