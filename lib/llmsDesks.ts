import prisma from "@/lib/prisma";
import { listingSlugNotIn } from "@/lib/listingExclusions";
import { decodeEntities } from "@/lib/decodeEntities";
import { SITE_URL, canonicalArticleSlug } from "@/lib/seo";
import { purvanchalArticleWhere } from "@/lib/purvanchal";
import { isDuplicateArticleCopy } from "@/lib/duplicateArticles";
import { formatIsoDateIST } from "@/lib/llms";

/** Dated headlines from the priority local desks and education desk. */
export async function deskArticleMarkdown(take: number): Promise<string> {
  const category = (value: string) => ({ contains: value, mode: "insensitive" as const });
  const english = (values: string[]) => ({
    AND: [
      { NOT: { language: "hi" } },
      { slug: listingSlugNotIn() },
      { OR: values.map((v) => ({ category: category(v) })) },
    ],
  });
  const desks = [
    { name: "Varanasi", path: "/varanasi-news", where: english(["Varanasi", "Banaras", "Kashi"]) },
    { name: "Gurugram", path: "/gurugram-news", where: english(["Gurugram", "Gurgaon"]) },
    { name: "Purvanchal (Hindi)", path: "/purvanchal-news", where: purvanchalArticleWhere() },
    { name: "Education", path: "/category/education", where: english(["Education"]) },
  ];
  try {
    const sections = await Promise.all(desks.map(async (desk) => {
      const rows = await prisma.article.findMany({
        where: desk.where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: take + 5,
        select: { slug: true, title: true, createdAt: true },
      });
      const lines: string[] = [];
      const seen = new Set<string>();
      for (const row of rows) {
        if (isDuplicateArticleCopy(row.slug)) continue;
        const slug = canonicalArticleSlug(row.slug);
        const title = decodeEntities(row.title).split(/\s+/).filter(Boolean).join(" ").replace(/\[/g, "(").replace(/\]/g, ")");
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !title || seen.has(slug)) continue;
        seen.add(slug);
        lines.push("- [" + title + "](" + SITE_URL + "/articles/" + slug + ") (" + formatIsoDateIST(row.createdAt) + ")");
        if (lines.length >= take) break;
      }
      if (!lines.length) return "";
      return ["### " + desk.name, "", "All stories: " + SITE_URL + desk.path, "", ...lines].join("\n");
    }));
    const available = sections.filter(Boolean);
    return available.length ? "## Latest stories by desk\n\n" + available.join("\n\n") : "";
  } catch (err) {
    console.error("LLMs desk stories failed:", err);
    return "";
  }
}
