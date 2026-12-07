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
  isEducationPrimaryArticle,
  relatedStoryCategoryLabel,
} from "./educationBrand";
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
  assert.equal(
    isEducationPrimaryArticle("India, Business, Education", "exam-notice"),
    true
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
  assert.equal(isEducationHubPath("/articles/cbse-date-sheet"), false);
  assert.equal(isEducationHubPath(null), false);
}

{
  const hubLead = "Education News Today: CBSE, UP Board and Exam News";
  const hubTitle = educationDocumentTitle(hubLead);
  assert.equal(hubTitle, `${hubLead} | ${DNE_NAME}`);
  assert.equal(hubTitle.length <= 85, true);
  assert.equal(educationDocumentTitle(`${hubLead} | Dalimss News`), hubTitle);
  assert.equal(
    educationDocumentTitle("CBSE date sheet 2026"),
    "CBSE date sheet 2026 | Dalimss News Education"
  );
  assert.equal(educationDocumentTitle("   "), DNE_NAME);
  assert.equal(educationDocumentTitle("| Dalimss News"), DNE_NAME);

  const longLead =
    "CBSE Class 10 and Class 12 board exam dates announced for students from every region this season after the official circular";
  const longTitle = educationDocumentTitle(longLead);
  assert.equal(longTitle.endsWith(` | ${DNE_NAME}`), true);
  assert.equal(longTitle.length <= 85, true);
  assert.equal(longTitle.includes("\u2026"), false);
  assert.equal(longTitle.includes("..."), false);
  const head = longTitle.slice(0, longTitle.length - ` | ${DNE_NAME}`.length);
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
  assert.equal(withArt.width, 1200);
  assert.equal(withArt.height, 675);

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
  assert.match(jsonLd, /dalimssNewsEducationOrganization/);
  assert.match(jsonLd, /"@id": ORGANIZATION_ID/);
  assert.match(jsonLd, /logo-square\.png/);
  assert.match(jsonLd, /articleSchemaType/);
}

console.log("educationBrand.test.ts ok");
