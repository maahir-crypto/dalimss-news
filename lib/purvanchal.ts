import type { Prisma } from "@prisma/client";
import { listingSlugNotIn } from "@/lib/listingExclusions";

export const PURVANCHAL_DISTRICTS = [
  { slug: "gorakhpur", nameEn: "Gorakhpur", nameHi: "गोरखपुर" },
  { slug: "deoria", nameEn: "Deoria", nameHi: "देवरिया" },
  { slug: "kushinagar", nameEn: "Kushinagar", nameHi: "कुशीनगर" },
  { slug: "maharajganj", nameEn: "Maharajganj", nameHi: "महराजगंज" },
  { slug: "azamgarh", nameEn: "Azamgarh", nameHi: "आजमगढ़" },
  { slug: "ballia", nameEn: "Ballia", nameHi: "बलिया" },
  { slug: "mau", nameEn: "Mau", nameHi: "मऊ" },
  { slug: "jaunpur", nameEn: "Jaunpur", nameHi: "जौनपुर" },
  { slug: "ghazipur", nameEn: "Ghazipur", nameHi: "गाजीपुर" },
  { slug: "chandauli", nameEn: "Chandauli", nameHi: "चंदौली" },
  { slug: "mirzapur", nameEn: "Mirzapur", nameHi: "मिर्जापुर" },
  { slug: "bhadohi", nameEn: "Bhadohi", nameHi: "भदोही" },
  { slug: "sonbhadra", nameEn: "Sonbhadra", nameHi: "सोनभद्र" },
  { slug: "basti", nameEn: "Basti", nameHi: "बस्ती" },
  { slug: "sant-kabir-nagar", nameEn: "Sant Kabir Nagar", nameHi: "संत कबीर नगर" },
  { slug: "siddharthnagar", nameEn: "Siddharthnagar", nameHi: "सिद्धार्थनगर" },
];

export type PurvanchalArticle = {
  language?: string | null;
  category?: string | null;
  slug?: string | null;
  tags?: string | null;
};

// Membership requires language === "hi" and category containing "Purvanchal",
// case-insensitively. District membership also requires a <districtSlug>- slug
// prefix or tags containing nameEn case-insensitively. Varanasi has its own desk.
export function isPurvanchalArticle(article: PurvanchalArticle): boolean {
  return article.language === "hi" &&
    Boolean(article.category?.toLowerCase().includes("purvanchal"));
}

export function purvanchalDistrictsForArticle(article: PurvanchalArticle): string[] {
  if (!isPurvanchalArticle(article)) return [];
  return PURVANCHAL_DISTRICTS.filter((district) =>
    article.slug?.startsWith(`${district.slug}-`) ||
    article.tags?.toLowerCase().includes(district.nameEn.toLowerCase())
  ).map((district) => district.slug);
}

export function purvanchalArticleWhere(districtSlug?: string): Prisma.ArticleWhereInput {
  const where: Prisma.ArticleWhereInput = {
    language: "hi",
    category: { contains: "Purvanchal", mode: "insensitive" },
    slug: listingSlugNotIn(),
  };
  if (districtSlug !== undefined) {
    const district = PURVANCHAL_DISTRICTS.find((item) => item.slug === districtSlug);
    // An unknown district must never silently become the whole hub.
    where.OR = district ? [
      { slug: { startsWith: `${district.slug}-` } },
      { tags: { contains: district.nameEn, mode: "insensitive" } },
    ] : [];
  }
  return where;
}
