// lib/categories.ts
// Central category definitions for national news structure

import { cityDeskFromSlug, sectionPath } from "@/lib/publicPaths";

export interface Category {
  slug: string;
  name: string;
  nameHi?: string; // Hindi name
  description: string;
  /** Full document title, including the site name. */
  seoTitle?: string;
  /** English H1. Falls back to "{name} News". */
  h1?: string;
  /** Optional longer intro shown under the H1. Falls back to description. */
  intro?: string;
  /** The value stored in the Article.category DB field that maps to this category */
  dbValues: string[];
  priority: number; // Sitemap priority
}

export const CATEGORIES: Category[] = [
  {
    slug: "india",
    name: "India",
    nameHi: "भारत",
    description:
      "Latest India news covering national headlines, government, courts, policy, and major incidents across the country.",
    dbValues: ["India", "National", "Politics", "india", "national", "politics"],
    priority: 0.9,
  },
  {
    slug: "uttar-pradesh",
    name: "Uttar Pradesh",
    nameHi: "उत्तर प्रदेश",
    description:
      "Uttar Pradesh news: state politics, infrastructure, law and order, education, weather and more from across UP.",
    intro: "This archive brings together reporting filed under Uttar Pradesh, including education, public notices, transport and local developments, with the newest stories first.",
    dbValues: [
      "Uttar Pradesh",
      "UP",
      "uttar pradesh",
      "up",
      "Uttar pradesh",
    ],
    priority: 0.9,
  },
  {
    slug: "varanasi",
    name: "Varanasi",
    nameHi: "वाराणसी",
    description:
      "Varanasi news and updates: local leadership, city development, culture, heritage, and community stories from Banaras.",
    dbValues: [
      "Varanasi",
      "varanasi",
      "Banaras",
      "banaras",
      "Kashi",
      "General News",
    ],
    priority: 0.9,
  },
  {
    slug: "gurgaon",
    name: "Gurugram",
    nameHi: "गुरुग्राम",
    description:
      "Gurugram news: local updates, infrastructure, corporate hubs, real estate, traffic, and civic developments.",
    dbValues: [
      "Gurugram",
      "gurugram",
      "Gurugram News",
      "Gurgaon",
      "gurgaon",
      "Gurgaon News",
    ],
    priority: 0.9,
  },
  {
    slug: "purvanchal",
    name: "Purvanchal",
    nameHi: "पूर्वांचल",
    description: "पूर्वांचल के जिलों की ताजा हिंदी खबरें और आधिकारिक सूचनाएं।",
    dbValues: ["Purvanchal", "purvanchal"],
    priority: 0.8,
  },
  {
    slug: "business",
    name: "Business",
    nameHi: "व्यापार",
    description:
      "Business and economy news: Indian companies, startups, markets, local business trends, and economic updates.",
    dbValues: ["Business", "business", "Economy", "economy", "Finance", "finance"],
    priority: 0.8,
  },
  {
    slug: "technology",
    name: "Technology",
    nameHi: "टेक्नोलॉजी",
    seoTitle: "Tech News Today: Latest Technology News India | Dalimss News",
    h1: "Tech News Today: Latest Technology News India",
    description:
      "Latest technology news today from India: phones, gadgets, apps, AI, digital policy, launches and official price lists.",
    dbValues: [
      "Technology",
      "technology",
      "Tech",
      "tech",
      "AI",
      "Digital",
    ],
    priority: 0.8,
  },
  {
    slug: "automotive",
    name: "Automotive",
    nameHi: "ऑटोमोबाइल",
    seoTitle: "Auto News Today: Latest Car & Bike News India | Dalimss News",
    h1: "Auto News Today: Latest Car & Bike News India",
    description:
      "Latest car and bike news today from India: new launches, electric vehicles, prices, road tests and industry updates.",
    dbValues: ["Automotive", "automotive"],
    priority: 0.8,
  },
  {
    slug: "education",
    name: "Education",
    nameHi: "शिक्षा",
    seoTitle:
      "Education News Today: CBSE, UP Board and Exam News | Dalimss Education",
    h1: "Education News Today: CBSE, UP Board, Exams and Results",
    description:
      "Latest education news today from India: CBSE and UP Board updates, exam dates, results, admissions, scholarships, and school and university notices.",
    intro:
      "Dalimss News covers education news for students, parents and schools in India, with a focus on CBSE and UP Board exam dates, results, admit cards, admissions and official circulars, plus university and school notices from Varanasi, Purvanchal and Gurugram. Use the topic selections to find applications, exam schedules and school notices. Check the board, academic session and deadline in the full report before acting; older notices remain accessible through the archive.",
    dbValues: ["Education", "education"],
    priority: 0.8,
  },
  {
    slug: "health",
    name: "Health",
    nameHi: "स्वास्थ्य",
    description:
      "Health news: public health updates, hospital news, medical advisories, and health awareness articles.",
    dbValues: ["Health", "health", "Medical", "medical"],
    priority: 0.8,
  },
  {
    slug: "sports",
    name: "Sports",
    nameHi: "खेल",
    description:
      "Sports news: cricket, football, Olympics, local sports, and athlete stories from India and around the world.",
    dbValues: ["Sports", "sports", "Cricket", "cricket"],
    priority: 0.8,
  },
  {
    slug: "reviews",
    name: "Reviews",
    nameHi: "समीक्षा",
    description:
      "In-depth reviews of wearables, gadgets, restaurants, travel destinations, services, and more \u2014 hands-on and original.",
    dbValues: ["Reviews", "reviews", "Review", "review"],
    priority: 0.7,
  },
  {
    slug: "explainers",
    name: "Explainers",
    nameHi: "विश्लेषण",
    description:
      "Simple backgrounders answering what happened, why it matters, and what comes next \u2014 on topics that matter to India.",
    dbValues: ["Explainers", "explainers", "Explainer", "explainer"],
    priority: 0.7,
  },
  {
    slug: "opinion",
    name: "Opinion",
    nameHi: "राय",
    description:
      "Opinion and analysis: clearly labeled opinion pieces separate from news reporting, with author bios and disclaimers.",
    dbValues: ["Opinion", "opinion", "Editorial", "editorial"],
    priority: 0.6,
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    nameHi: "मनोरंजन",
    description:
      "Entertainment news: Bollywood, TV, OTT, music, events, and celebrity stories from India.",
    dbValues: ["Entertainment", "entertainment", "Bollywood", "bollywood"],
    priority: 0.7,
  },
  {
    slug: "lifestyle",
    name: "Lifestyle",
    nameHi: "लाइफस्टाइल",
    description:
      "Lifestyle from Gurugram and across India: restaurants and cafes, fitness and wellness, shopping, events and everyday city guides.",
    dbValues: ["Lifestyle", "lifestyle"],
    priority: 0.7,
  },
  {
    slug: "world",
    name: "World",
    nameHi: "विश्व",
    description:
      "World news: global stories with an India angle, from Dalimss News.",
    dbValues: ["World", "world"],
    priority: 0.7,
  },
];

/**
 * Find a category by its URL slug
 */

/** Short category abbreviations must match a whole category word. */
export function isShortCategoryValue(value: string): boolean {
  const v = value.toLowerCase();
  return v === "ai" || v === "up";
}

const CATEGORY_DELIMITERS = [",", " ", "/"];

type CategoryCondition = {
  category: {
    equals?: string;
    contains?: string;
    startsWith?: string;
    endsWith?: string;
    mode: "insensitive";
  };
};

export function categoryValueWhere(values: readonly string[]): CategoryCondition[] {
  const out: CategoryCondition[] = [];
  const shortSeen = new Set<string>();
  const add = (condition: { equals?: string; contains?: string; startsWith?: string; endsWith?: string }) => {
    out.push({ category: { ...condition, mode: "insensitive" } });
  };
  for (const value of values) {
    if (!isShortCategoryValue(value)) {
      add({ contains: value });
      continue;
    }
    if (shortSeen.has(value.toLowerCase())) continue;
    shortSeen.add(value.toLowerCase());
    add({ equals: value });
    for (const left of CATEGORY_DELIMITERS) {
      add({ startsWith: value + left });
      add({ endsWith: left + value });
      for (const right of CATEGORY_DELIMITERS) add({ contains: left + value + right });
    }
  }
  return out;
}

export function categoryTextMatches(category: string | null | undefined, values: readonly string[]): boolean {
  const text = (category || "").toLowerCase();
  const pattern = new RegExp("[^a-z]+");
  const tokens = text.split(pattern);
  return values.some((value) => {
    const v = value.toLowerCase();
    return isShortCategoryValue(v) ? tokens.indexOf(v) !== -1 : text.includes(v);
  });
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

/**
 * Destination for a legacy `/?category=` query.
 * City categories go straight to their topic hubs. Other known categories
 * go to `/category/<slug>`. Anything else goes home.
 */
export function categoryQueryDestination(value: string): string {
  const trimmed = value.trim();
  if (
    !trimmed ||
    trimmed.indexOf("[") !== -1 ||
    trimmed.indexOf("]") !== -1
  ) {
    return "/";
  }
  const category =
    getCategoryBySlug(trimmed) ||
    getCategoryBySlug(trimmed.toLowerCase()) ||
    getCategoryByDbValue(trimmed);
  return category ? sectionPath(category.slug) : "/";
}

/**
 * Find a category by a database category value
 */
export function getCategoryByDbValue(dbValue: string): Category | undefined {
  return CATEGORIES.find((c) =>
    c.dbValues.some(
      (v) => v.toLowerCase() === dbValue.toLowerCase()
    )
  );
}

/**
 * Resolve comma-separated database values into distinct public categories.
 */
export function getCategoriesByDbValue(
  dbValue: string | null | undefined
): Category[] {
  if (!dbValue) return [];

  const seen = new Set<string>();

  return dbValue
    .split(",")
    .map((value) => getCategoryByDbValue(value.trim()))
    .filter((category): category is Category => {
      if (!category || seen.has(category.slug)) return false;
      seen.add(category.slug);
      return true;
    });
}

/** City sections that should own the article breadcrumb when present. */
const BREADCRUMB_CITY_SLUGS = new Set(["varanasi", "gurgaon", "purvanchal"]);

/**
 * Category shown in the article breadcrumb and BreadcrumbList.
 * Accepts an already resolved category list, or the stored category string.
 * Varanasi, Gurugram and Purvanchal win over a trailing topic such as
 * Business or Education. When multiple desks are present, the later one
 * in category order is used. Otherwise the last category is kept.
 */
export function pickBreadcrumbCategory(
  input: readonly Category[] | string | null | undefined
): Category | undefined {
  const categories =
    typeof input === "string" || input == null
      ? getCategoriesByDbValue(input)
      : input;
  for (let index = categories.length - 1; index >= 0; index -= 1) {
    const category = categories[index];
    if (category && BREADCRUMB_CITY_SLUGS.has(category.slug)) return category;
  }
  return categories.length > 0 ? categories[categories.length - 1] : undefined;
}

/**
 * Category for the article breadcrumb and the city hub link.
 * A slug prefix (gurugram-, gurgaon-, or varanasi-) wins over the stored
 * category, so the other city cannot take the hub link.
 * Without a prefix, pickBreadcrumbCategory applies.
 */
export function articleBreadcrumbCategory(
  category: string | null | undefined,
  slug?: string | null
): Category | undefined {
  const desk = cityDeskFromSlug(slug);
  if (desk) {
    const city = getCategoryBySlug(desk);
    if (city) return city;
  }
  return pickBreadcrumbCategory(category);
}

/**
 * Get the category slug for a given article's DB category value
 */
export function getCategorySlug(dbCategory: string | null | undefined): string {
  if (!dbCategory) return "varanasi"; // Default
  const cat = getCategoriesByDbValue(dbCategory)[0];
  return cat?.slug || "varanasi";
}

/**
 * Navigation items for the top nav bar
 */
export const NAV_CATEGORIES = [
  { slug: "india", name: "India" },
  { slug: "uttar-pradesh", name: "UP" },
  { slug: "varanasi", name: "Varanasi" },
  { slug: "gurgaon", name: "Gurugram" },
  { slug: "education", name: "Education" },
  { slug: "business", name: "Business" },
  { slug: "technology", name: "Tech" },
  { slug: "automotive", name: "Automotive" },
  { slug: "health", name: "Health" },
  { slug: "sports", name: "Sports" },
  { slug: "reviews", name: "Reviews" },
  { slug: "entertainment", name: "Entertainment" },
  { slug: "lifestyle", name: "Lifestyle" },
  { slug: "world", name: "World" },
];
