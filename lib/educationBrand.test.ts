import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CATEGORIES } from "./categories";
import {
  DNE_BAND_HEIGHT,
  DNE_ICON_SIZE,
  DNE_LOGO_FILE_HEIGHT,
  DNE_LOGO_FILE_WIDTH,
  DNE_LOGO_HEIGHT,
  DNE_LOGO_WIDTH,
  DNE_NAME,
  DNE_TITLE_NAME,
  DNE_OG_HEIGHT,
  DNE_OG_WIDTH,
  DNE_ORGANIZATION_ID,
  DNE_SHORT_NAME,
  DNE_URL,
  articleShareImage,
  dalimssNewsEducationOrganization,
  educationDocumentTitle,
  educationKickerLabel,
  educationSourceOrganization,
  isEducationHubPath,
  relatedStoryCategoryLabel,
} from "./educationBrand";
import { isEducationPrimaryArticle } from "./educationPrimary";
import { ORGANIZATION_ID, newsMediaOrganizationSchema } from "./seo";

function pngInfo(relativePath: string): {
  width: number;
  height: number;
  colorType: number;
} {
  const buf = readFileSync(new URL(relativePath, import.meta.url));
  assert.equal(buf.subarray(1, 4).toString("ascii"), "PNG");
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
    colorType: buf[25],
  };
}

const education = CATEGORIES.find((item) => item.slug === "education");
assert.ok(education);

{
  assert.equal(isEducationPrimaryArticle("Education", "cbse-date-sheet"), true);
  assert.equal(isEducationPrimaryArticle("education", "up-board-result"), true);
  // Business is a news desk. It keeps the story even when Education is
  // also filed, including when Education is the last category.
  assert.equal(
    isEducationPrimaryArticle("India, Business, Education", "exam-notice"),
    false
  );
  assert.equal(
    isEducationPrimaryArticle("India, Uttar Pradesh, Varanasi, Education", "campus-note"),
    false
  );
  assert.equal(
    isEducationPrimaryArticle("Education", "varanasi-school-closure"),
    false
  );
  assert.equal(isEducationPrimaryArticle("Education, Business", "campus-note"), false);
  assert.equal(isEducationPrimaryArticle("Business", "auto-note"), false);
  assert.equal(isEducationPrimaryArticle("India, Purvanchal, Education", "notice"), false);
  assert.equal(isEducationPrimaryArticle(null, null), false);
  assert.equal(isEducationPrimaryArticle("", "note"), false);
  assert.equal(isEducationPrimaryArticle("India, Education", "board-circular"), true);
  assert.equal(isEducationPrimaryArticle("Uttar Pradesh, Education", "board-circular"), true);
  assert.equal(isEducationPrimaryArticle("Education, Opinion", "guest-note"), true);
  assert.equal(isEducationPrimaryArticle("Education, Explainer", "how-boards-work"), true);
  assert.equal(isEducationPrimaryArticle("Education, Interview", "principal-q-and-a"), true);
  assert.equal(isEducationPrimaryArticle("Education, Q&A", "exam-questions"), true);
  assert.equal(isEducationPrimaryArticle("Education, Guest", "guest-column"), true);
  assert.equal(isEducationPrimaryArticle("Opinion, Education", "voices-note"), true);
  assert.equal(
    isEducationPrimaryArticle({
      category: "Opinion",
      slug: "school-voices",
      tags: "Education Voices",
    }),
    true
  );
  assert.equal(
    isEducationPrimaryArticle({
      category: "Education",
      slug: "guest-column",
      customAuthor: "Asha Verma, Principal, City School",
      authorType: "guest",
    }),
    true
  );
  assert.equal(isEducationPrimaryArticle("Education, Health", "hospital-note"), false);
  assert.equal(isEducationPrimaryArticle("Education, Sports", "campus-match"), false);
  assert.equal(isEducationPrimaryArticle("Technology, Education", "ai-classroom"), false);
  assert.equal(isEducationPrimaryArticle("Education, Tech", "gadget-class"), false);
  assert.equal(isEducationPrimaryArticle("Education, Auto", "school-bus"), false);
  assert.equal(isEducationPrimaryArticle("Education, Automotive", "school-bus"), false);
  assert.equal(isEducationPrimaryArticle("Education, World", "foreign-campus"), false);
  assert.equal(isEducationPrimaryArticle("Education, Startups", "edtech-round"), false);
  assert.equal(isEducationPrimaryArticle("Startup, Education", "edtech-round"), false);
  assert.equal(
    isEducationPrimaryArticle({
      category: "Education, Business",
      slug: "school-markets",
      tags: "Education Voices",
      authorType: "guest",
      customAuthor: "Asha Verma, Principal, City School",
    }),
    false
  );
  assert.equal(
    isEducationPrimaryArticle({
      category: "Education, Opinion",
      slug: "varanasi-school-voices",
      tags: "Education Voices",
    }),
    false
  );
  assert.equal(
    isEducationPrimaryArticle({
      category: "Varanasi, Education, Opinion",
      slug: "campus-note",
      tags: "Education Voices",
    }),
    false
  );
  assert.equal(
    isEducationPrimaryArticle({
      category: "Education, Opinion",
      slug: "gurugram-school-voices",
      tags: "Education Voices",
    }),
    false
  );
  assert.equal(
    isEducationPrimaryArticle("Education, Purvanchal, Opinion", "district-class"),
    false
  );
}

{
  // Live fields from
  // curl --http1.1 https://dalimss.news/articles/archana-s-mankotia-on-girls-leadership-through-lead-i
  // __NEXT_DATA__.props.pageProps.article on 7 December 2026.
  const archana = {
    slug: "archana-s-mankotia-on-girls-leadership-through-lead-i",
    category: "Education, Opinion",
    tags: "Education Voices, Education, Opinion",
    customAuthor: "Archana S Mankotia, Director, Maharani Gayatri Devi Girls' School",
    authorType: "guest",
    reportingBasis:
      "Guest email Q&A sent to Dalimss News Education by Archana S Mankotia, Director, Maharani Gayatri Devi Girls' School, on 2026-12-07T04:38.",
    metaTitle: "Archana S Mankotia on leadership: Learning through practice",
  };
  assert.equal(isEducationPrimaryArticle(archana), true);
  assert.equal(
    isEducationPrimaryArticle({
      category: archana.category,
      slug: archana.slug,
    }),
    true
  );
  const source = educationSourceOrganization(
    archana.category,
    archana.slug,
    isEducationPrimaryArticle(archana)
  );
  assert.equal(source?.name, DNE_NAME);
  assert.equal(source?.url, "https://dalimss.news/category/education");
  const title = educationDocumentTitle(archana.metaTitle);
  assert.equal(title.startsWith("Archana S Mankotia on leadership"), true);
  assert.equal(title.endsWith(` | ${DNE_TITLE_NAME}`), true);
  assert.equal(title.includes("\u2014"), false);
  assert.equal(title.length <= 80, true);
  const share = articleShareImage({
    mediaUrl: null,
    category: archana.category,
    slug: archana.slug,
    educationPrimary: true,
  });
  assert.equal(share.fallback, true);
  assert.equal(share.url, "https://dalimss.news/brand/dne-og.png");
  assert.equal(
    educationSourceOrganization(archana.category, archana.slug, false),
    null
  );
}

{
  assert.equal(isEducationHubPath("/category/education"), true);
  assert.equal(isEducationHubPath("/category/education/"), true);
  assert.equal(isEducationHubPath("/category/education?page=2"), true);
  assert.equal(isEducationHubPath("/education-voices"), true);
  assert.equal(isEducationHubPath("/education-voices/"), true);
  assert.equal(isEducationHubPath("/education-voices/guest"), true);
  assert.equal(isEducationHubPath("/education-rankings"), true);
  assert.equal(isEducationHubPath("/education-rankings?year=2026"), true);
  assert.equal(isEducationHubPath("/category/business"), false);
  assert.equal(isEducationHubPath("/category/educational"), false);
  assert.equal(isEducationHubPath("/education"), false);
  assert.equal(isEducationHubPath("/education/ugc-net"), true);
  assert.equal(isEducationHubPath("/education/cbse/"), true);
  assert.equal(isEducationHubPath("/education/feed.xml"), false);
  assert.equal(isEducationHubPath("/articles/cbse-date-sheet"), false);
  assert.equal(isEducationHubPath(null), false);
}

{
  const hubLead = "Education News Today: CBSE, UP Board and Exam News";
  const hubTitle = educationDocumentTitle(hubLead);
  assert.equal(hubTitle, `${hubLead} | ${DNE_TITLE_NAME}`);
  assert.equal(hubTitle.length <= 80, true);
  assert.equal(educationDocumentTitle(`${hubLead} | Dalimss News`), hubTitle);
  assert.equal(
    educationDocumentTitle(`${hubLead} | Dalimss News Education`),
    hubTitle
  );
  assert.equal(
    educationDocumentTitle("CBSE date sheet 2026"),
    "CBSE date sheet 2026 | Dalimss Education"
  );
  assert.equal(educationDocumentTitle("   "), DNE_TITLE_NAME);
  assert.equal(educationDocumentTitle("| Dalimss News"), DNE_TITLE_NAME);

  const longLead =
    "CBSE Class 10 and Class 12 board exam dates announced for students from every region this season after the official circular";
  const longTitle = educationDocumentTitle(longLead);
  assert.equal(longTitle.endsWith(` | ${DNE_TITLE_NAME}`), true);
  assert.equal(longTitle.length <= 80, true);
  assert.equal(longTitle.includes("\u2026"), false);
  assert.equal(longTitle.includes("..."), false);
  const head = longTitle.slice(0, longTitle.length - ` | ${DNE_TITLE_NAME}`.length);
  assert.equal(longLead.startsWith(head), true);
  assert.equal(longLead.charAt(head.length), " ");
  assert.equal(/\b(from|to|for|and|the)$/i.test(head), false);
  assert.equal(education?.seoTitle, hubTitle);
  assert.equal(
    education?.h1,
    "Education News Today: CBSE, UP Board, Exams and Results"
  );
  assert.equal(education?.name, "Education");
  assert.equal(education?.nameHi, "शिक्षा");
  assert.equal(hubTitle.includes("\u2014"), false);
  assert.equal(hubTitle.includes("\u2013"), false);
}

{
  assert.equal(
    educationKickerLabel(education, false),
    DNE_NAME
  );
  assert.equal(educationKickerLabel(education, true), DNE_NAME);
  const business = CATEGORIES.find((item) => item.slug === "business");
  assert.ok(business);
  assert.equal(educationKickerLabel(business, false), "Business");
  assert.equal(relatedStoryCategoryLabel("Education", "cbse-date-sheet", false), DNE_SHORT_NAME);
  assert.equal(
    relatedStoryCategoryLabel("India, Education", "board-result", false),
    DNE_SHORT_NAME
  );
  assert.equal(
    relatedStoryCategoryLabel("India, Varanasi, Education", "city-note", false),
    "India"
  );
  assert.equal(
    relatedStoryCategoryLabel("Education, Varanasi", "campus-note", true),
    DNE_SHORT_NAME
  );
  const varanasi = CATEGORIES.find((item) => item.slug === "varanasi");
  assert.equal(
    relatedStoryCategoryLabel("Varanasi", "city-note", true),
    varanasi?.nameHi
  );
}

{
  const org = dalimssNewsEducationOrganization();
  assert.equal(org["@type"], "Organization");
  assert.equal(org["@id"], DNE_ORGANIZATION_ID);
  assert.notEqual(org["@id"], ORGANIZATION_ID);
  assert.equal(org.name, DNE_NAME);
  assert.equal(org.url, DNE_URL);
  assert.equal(org.url, "https://dalimss.news/category/education");
  assert.equal(org.logo["@type"], "ImageObject");
  assert.equal(org.logo.url, "https://dalimss.news/brand/dne-icon.png");
  assert.equal(org.logo.width, DNE_ICON_SIZE);
  assert.equal(org.logo.height, DNE_ICON_SIZE);
  assert.equal(org.parentOrganization.name, "Dalimss News");
  assert.equal(org.parentOrganization["@id"], ORGANIZATION_ID);
  assert.equal(org.parentOrganization["@type"], "NewsMediaOrganization");

  const site = newsMediaOrganizationSchema();
  assert.equal(site["@type"], "NewsMediaOrganization");
  assert.equal(site.name, "Dalimss News");
  assert.equal(site["@id"], ORGANIZATION_ID);
  assert.equal(site.parentOrganization.name, "PAMF Digimedia Private Limited");
  assert.equal(JSON.stringify(site).includes(DNE_NAME), false);

  const source = educationSourceOrganization("Education", "cbse-date-sheet");
  assert.equal(source?.["@type"], "Organization");
  assert.equal(source?.["@id"], DNE_ORGANIZATION_ID);
  assert.equal(source?.name, DNE_NAME);
  assert.equal(source?.url, DNE_URL);
  assert.equal(
    educationSourceOrganization("Varanasi, Education", "campus-note"),
    null
  );
  assert.equal(educationSourceOrganization("Business", "auto-note"), null);

  const withArt = articleShareImage({
    mediaUrl: "/uploads/story.jpg",
    category: "Education",
    slug: "cbse-date-sheet",
  });
  assert.equal(withArt.fallback, false);
  assert.equal(withArt.url, "https://dalimss.news/uploads/story.jpg");
  assert.equal(withArt.width, 1600);
  assert.equal(withArt.height, 900);

  const fallback = articleShareImage({
    mediaUrl: null,
    category: "Education",
    slug: "cbse-date-sheet",
  });
  assert.equal(fallback.fallback, true);
  assert.equal(fallback.url, "https://dalimss.news/brand/dne-og.png");
  assert.equal(fallback.width, DNE_OG_WIDTH);
  assert.equal(fallback.height, DNE_OG_HEIGHT);

  const other = articleShareImage({
    mediaUrl: "",
    category: "Business",
    slug: "market-note",
  });
  assert.equal(other.fallback, false);
  assert.equal(other.url, "https://dalimss.news/logo.png");
}

{
  const logo = pngInfo("../public/brand/dne-logo.png");
  assert.equal(logo.width, DNE_LOGO_FILE_WIDTH);
  assert.equal(logo.height, DNE_LOGO_FILE_HEIGHT);
  assert.equal(logo.width, DNE_LOGO_WIDTH * 2);
  assert.equal(logo.height, DNE_LOGO_HEIGHT * 2);
  assert.equal(logo.colorType, 6);
  assert.equal(DNE_LOGO_HEIGHT < DNE_BAND_HEIGHT, true);

  const webp = readFileSync(new URL("../public/brand/dne-logo.webp", import.meta.url));
  assert.equal(webp.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(webp.subarray(8, 12).toString("ascii"), "WEBP");
  assert.equal(webp.length > 0, true);

  const icon = pngInfo("../public/brand/dne-icon.png");
  assert.equal(icon.width, DNE_ICON_SIZE);
  assert.equal(icon.height, DNE_ICON_SIZE);
  assert.equal(icon.colorType, 2);

  const og = pngInfo("../public/brand/dne-og.png");
  assert.equal(og.width, DNE_OG_WIDTH);
  assert.equal(og.height, DNE_OG_HEIGHT);
  assert.equal(og.colorType, 2);
}

{
  const band = readFileSync(
    new URL("../components/EducationBrandBand.tsx", import.meta.url),
    "utf8"
  );
  assert.match(band, /height: DNE_BAND_HEIGHT/);
  assert.match(band, /width=\{DNE_LOGO_WIDTH\}/);
  assert.match(band, /height=\{DNE_LOGO_HEIGHT\}/);
  assert.match(band, /href=\{DNE_PATH\}/);
  assert.match(band, /#1f1f1f/);
  assert.doesNotMatch(band, /loading="lazy"/);
  assert.equal(band.includes("\u2014"), false);

  const layout = readFileSync(
    new URL("../components/Layout.tsx", import.meta.url),
    "utf8"
  );
  assert.match(layout, /EducationBrandBand/);
  assert.match(layout, /isEducationHubPath/);

  const articlePage = readFileSync(
    new URL("../pages/articles/[slug].tsx", import.meta.url),
    "utf8"
  );
  assert.match(articlePage, /educationDocumentTitle/);
  assert.match(articlePage, /EducationBrandBand/);
  assert.match(articlePage, /isEducationPrimaryArticle/);
  assert.match(articlePage, /isEducationArticle\s*\?\s*\[\s*\{\s*name:\s*DNE_NAME/);

  const categoryPage = readFileSync(
    new URL("../pages/category/[slug].tsx", import.meta.url),
    "utf8"
  );
  assert.match(categoryPage, /Dalimss News Education breadcrumb/);
  assert.match(categoryPage, /dalimssNewsEducationOrganization/);
  assert.match(categoryPage, /DNE_OG_IMAGE/);

  const jsonLd = readFileSync(
    new URL("../components/ArticleJsonLd.tsx", import.meta.url),
    "utf8"
  );
  assert.match(jsonLd, /sourceOrganization: educationSource/);
  assert.match(jsonLd, /educationPrimary/);
  assert.match(jsonLd, /dalimssNewsEducationOrganization/);
  assert.match(jsonLd, /"@id": ORGANIZATION_ID/);
  assert.match(jsonLd, /logo-square\.png/);
  assert.match(jsonLd, /articleSchemaType/);
}

console.log("educationBrand.test.ts ok");
