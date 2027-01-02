import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CATEGORY_HUB_PATHS,
  articlePath,
  categoryPath,
  cityDeskFromSlug,
  cityHubMoreNewsLink,
  sectionPath,
} from "./publicPaths";
import { itemListSchema, newsMediaOrganizationSchema } from "./seo";

assert.equal(sectionPath("varanasi"), "/varanasi-news");
assert.equal(sectionPath("gurgaon"), "/gurugram-news");
assert.equal(sectionPath("technology"), "/category/technology");
assert.equal(sectionPath("automotive"), "/category/automotive");
assert.equal(sectionPath("[slug]"), "/");
assert.equal(categoryPath("varanasi"), "/varanasi-news");
assert.equal(categoryPath("gurgaon"), "/gurugram-news");
assert.equal(categoryPath("technology"), "/category/technology");
assert.equal(CATEGORY_HUB_PATHS.varanasi, "/varanasi-news");
assert.equal(CATEGORY_HUB_PATHS.gurgaon, "/gurugram-news");
assert.equal(articlePath("honor-x9b-battery-80-percent-1000-cycles"), "/articles/honor-x9b-battery-80-percent-1000-cycles");

assert.deepEqual(cityHubMoreNewsLink("varanasi"), {
  href: "/varanasi-news",
  label: "More Varanasi news",
});
assert.deepEqual(cityHubMoreNewsLink("gurgaon"), {
  href: "/gurugram-news",
  label: "More Gurugram news",
});
assert.deepEqual(cityHubMoreNewsLink("varanasi", "en"), {
  href: "/varanasi-news",
  label: "More Varanasi news",
});
assert.deepEqual(cityHubMoreNewsLink("gurgaon", "en"), {
  href: "/gurugram-news",
  label: "More Gurugram news",
});
assert.deepEqual(cityHubMoreNewsLink("varanasi", "hi"), {
  href: "/varanasi-news",
  label: "और वाराणसी समाचार",
});
assert.deepEqual(cityHubMoreNewsLink("gurgaon", "hi"), {
  href: "/gurugram-news",
  label: "और गुरुग्राम समाचार",
});
assert.equal(cityHubMoreNewsLink("business"), null);
assert.equal(cityHubMoreNewsLink("business", "hi"), null);
assert.equal(cityHubMoreNewsLink(null, "hi"), null);
assert.equal(cityHubMoreNewsLink(null), null);
assert.equal(cityHubMoreNewsLink(undefined), null);

assert.equal(
  cityDeskFromSlug("gurugram-seniors-varanasi-pilgrimage-registration-december2"),
  "gurgaon"
);
assert.equal(cityDeskFromSlug("gurgaon-gmda-water-notice"), "gurgaon");
assert.equal(cityDeskFromSlug("varanasi-delegation-visits-gurugram"), "varanasi");
assert.equal(cityDeskFromSlug("seniors-pilgrimage-registration"), null);
assert.equal(cityDeskFromSlug("Gurugram-Traffic-Plan"), "gurgaon");
assert.equal(cityDeskFromSlug("varanasi"), null);
assert.equal(cityDeskFromSlug(null), null);

const items = itemListSchema([
  { name: "One", url: "https://dalimss.news/articles/one" },
  { name: "Two", url: "https://dalimss.news/articles/two" },
]);
assert.equal(items["@type"], "ItemList");
assert.equal(items.numberOfItems, 2);
assert.equal(items.itemListElement[0].position, 1);
assert.equal(items.itemListElement[1].url, "https://dalimss.news/articles/two");

const org = newsMediaOrganizationSchema();
assert.equal(org["@type"], "NewsMediaOrganization");
assert.equal(org.foundingDate, "2024-02");
assert.equal(org.telephone, "+91-9519451993");
assert.equal(org.address["@type"], "PostalAddress");
assert.equal(org.address.streetAddress, "D.58, 520B, Sigra - Mahmoorganj Rd, Sigra");
assert.equal(org.address.addressLocality, "Varanasi");
assert.equal(org.address.addressRegion, "Uttar Pradesh");
assert.equal(org.address.postalCode, "221002");
assert.equal(org.address.addressCountry, "IN");
assert.equal(org.contactPoint.telephone, "+91-6392752976");
assert.equal(org.contactPoint.email, "editor@dalimss.news");
assert.ok(org.sameAs.includes("https://www.instagram.com/dalimss.news.banaras/"));
assert.ok(org.sameAs.includes("https://www.youtube.com/@dalimss_news"));
assert.ok(org.sameAs.includes("https://x.com/Dalimss_News"));
assert.deepEqual(org.sameAs, [
  "https://www.instagram.com/dalimss.news.banaras/",
  "https://www.youtube.com/@dalimss_news",
  "https://x.com/Dalimss_News",
  "https://www.linkedin.com/company/dalimss-news",
  "https://flipboard.com/@dalimssnews",
  "https://apps.apple.com/in/app/dalimss-news/id6846127204",
  "https://play.google.com/store/apps/details?id=com.dalimss.dalimss_news",
  "https://app.dalimss.news",
  "https://olo.news/source/1262-dalimss-news",
  "https://www.kaggle.com/dalimssnews",
]);
assert.equal(new Set(org.sameAs).size, org.sameAs.length);
assert.equal(org.description.includes("phone and car price guides"), false);
assert.ok(org.description.includes("national India news"));
assert.ok(org.description.includes("Indian education"));
assert.ok(org.description.includes("Varanasi"));
assert.ok(org.description.includes("Gurugram"));
assert.ok(org.description.includes("Purvanchal Hindi news"));
const contactSchema = readFileSync(new URL("../pages/contact.tsx", import.meta.url), "utf8");
const homeSchema = readFileSync(new URL("../pages/index.tsx", import.meta.url), "utf8");
assert.ok(contactSchema.includes("ORGANIZATION_SAME_AS"));
assert.ok(homeSchema.includes("ORGANIZATION_SAME_AS"));
assert.ok(homeSchema.includes("ORGANIZATION_DESCRIPTION"));
assert.equal(homeSchema.includes("phone and car price guides") && homeSchema.includes("description: HOME_DESCRIPTION"), false);
assert.equal(org.publishingPrinciples, "https://dalimss.news/editorial-policy");
assert.equal(org.correctionsPolicy, "https://dalimss.news/corrections-policy");
assert.equal(org.ownershipFundingInfo, "https://dalimss.news/ownership");
assert.equal(org.masthead, "https://dalimss.news/masthead");
assert.equal(org.parentOrganization.name, "PAMF Digimedia Private Limited");
assert.equal(org.founder.name, "Maahir Madhok");
assert.ok(org.areaServed.some((place: { name: string }) => place.name === "Varanasi"));
assert.ok(org.areaServed.some((place: { name: string }) => place.name === "Gurugram"));

assert.equal(sectionPath("purvanchal"), "/purvanchal-news");
assert.equal(categoryPath("purvanchal"), "/purvanchal-news");
assert.deepEqual(cityHubMoreNewsLink("purvanchal", "hi"), {
  href: "/purvanchal-news", label: "और पूर्वांचल समाचार",
});
