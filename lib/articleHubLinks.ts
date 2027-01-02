import { articleBreadcrumbCategory, getCategoriesByDbValue } from "./categories";
import { cityHubMoreNewsLink } from "./publicPaths";
import { isPurvanchalArticle, PURVANCHAL_DISTRICTS } from "./purvanchal";

type Article = { slug: string; category?: string | null; language?: string | null };

/** Related-reading exits, from existing desk/category membership, without database reads. */
export function articleHubLinks(article: Article): { href: string; label: string }[] {
  const primary = isPurvanchalArticle(article)
    ? "purvanchal"
    : articleBreadcrumbCategory(article.category, article.slug)?.slug;
  const city = cityHubMoreNewsLink(primary, article.language);
  const links = city ? [city] : [];
  const isEducation = getCategoriesByDbValue(article.category).some((category) => category.slug === "education");
  if (isEducation) {
    links.push({ href: "/category/education", label: article.language === "hi" ? "शिक्षा की और खबरें" : "More education news and notices" });
  }
  if (primary === "varanasi" || primary === "gurgaon" || isEducation || article.language === "hi") {
    links.push({ href: "/app", label: article.language === "hi" ? "Dalimss News ऐप में खबरें पढ़ें" : "Read Dalimss News in the app" });
  }
  return links;
}

/** Only an explicit district slug prefix can add a district breadcrumb. */
export function articleDistrictBreadcrumb(article: Article) {
  if (!isPurvanchalArticle(article)) return null;
  const district = PURVANCHAL_DISTRICTS.find((item) => article.slug.startsWith(`${item.slug}-`));
  return district ? { name: `${district.nameHi} समाचार`, href: `/purvanchal-news/${district.slug}` } : null;
}
