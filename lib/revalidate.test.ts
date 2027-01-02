import assert from "node:assert/strict";
import { articleRevalidatePaths, listingHtmlCacheTags } from "./revalidate";

const article = {
  slug: "city-phone-launch",
  category: "Technology",
  language: "en",
  title: "Varanasi airport expansion",
  content: "Gurugram traffic update",
};

{
  const paths = articleRevalidatePaths(article);
  assert.equal(paths.includes("/"), true);
  assert.equal(paths.includes("/articles/city-phone-launch"), true);
  assert.equal(paths.includes("/category/technology"), false);
  assert.equal(paths.includes("/varanasi-news"), false);
  assert.equal(paths.includes("/gurugram-news"), false);
  assert.equal(paths.includes("/varanasi-airport-news"), false);
}

{
  const tags = listingHtmlCacheTags(article);
  assert.equal(tags.includes("listing-category-technology"), true);
  assert.equal(tags.includes("listing-varanasi-news"), true);
  assert.equal(tags.includes("listing-gurugram-news"), false);
  assert.equal(tags.includes("listing-varanasi-airport-news"), true);
  assert.equal(tags.includes("listing-varanasi-news-civic-updates"), true);
  assert.equal(tags.includes("listing-gurugram-news-civic-updates"), false);
  assert.equal(tags.includes("listing-category-automotive"), false);
}

{
  const moved = listingHtmlCacheTags({
    slug: "moved-story",
    category: "Automotive",
    language: "en",
    title: "New bikes",
    previous: {
      category: "Technology",
      language: "en",
      title: "Old phones",
    },
  });
  assert.equal(moved.includes("listing-category-automotive"), true);
  assert.equal(moved.includes("listing-category-technology"), true);
}

{
  const hindi = {
    slug: "hindi-story",
    category: "Technology",
    language: "hi",
    title: "Varanasi",
  };
  assert.deepEqual(articleRevalidatePaths(hindi), ["/articles/hindi-story"]);
  assert.deepEqual(listingHtmlCacheTags(hindi), ["listing-hindi"]);
}

{
  const traffic = listingHtmlCacheTags({
    slug: "varanasi-traffic-diversion",
    language: "en",
    title: "Varanasi traffic diversion near Cantt",
    category: "Varanasi",
  });
  assert.equal(traffic.includes("listing-varanasi-news"), true);
  assert.equal(traffic.includes("listing-varanasi-news-civic-updates"), true);
  assert.equal(traffic.includes("listing-gurugram-news-civic-updates"), false);
}

{
  const hindiCivic = listingHtmlCacheTags({
    slug: "varanasi-school-chhutti",
    language: "hi",
    title: "वाराणसी में स्कूल की छुट्टी",
    category: "Varanasi",
  });
  assert.deepEqual(hindiCivic, ["listing-hindi", "listing-varanasi-news-civic-updates"]);
}

{
  const edited = listingHtmlCacheTags({
    slug: "city-note",
    language: "en",
    title: "Varanasi market hours",
    previous: {
      language: "en",
      title: "Varanasi traffic diversion",
    },
  });
  assert.equal(edited.includes("listing-varanasi-news-civic-updates"), true);
}

console.log("revalidate.test.ts ok");

{
  const tags = listingHtmlCacheTags({
    slug: "gorakhpur-school-notice", category: "India, PURVANCHAL", language: "hi", tags: "Sant Kabir Nagar",
  });
  assert.deepEqual(tags, ["listing-hindi", "listing-purvanchal-news", "listing-purvanchal-news-gorakhpur", "listing-purvanchal-news-sant-kabir-nagar"]);
  assert.deepEqual(listingHtmlCacheTags({ slug: "gorakhpur-notice", category: "Purvanchal", language: "en" }).filter((tag) => tag.startsWith("listing-purvanchal-news")), []);
}

{
  const tags = listingHtmlCacheTags({
    slug: "ballia-notice", language: "hi", category: "Purvanchal", tags: "Deoria",
    previousSlug: "gorakhpur-notice",
    previous: { language: "hi", category: "Purvanchal", tags: "Sant Kabir Nagar" },
  });
  for (const district of ["gorakhpur", "ballia", "deoria", "sant-kabir-nagar"]) {
    assert.ok(tags.includes(`listing-purvanchal-news-${district}`));
  }
  const removed = listingHtmlCacheTags({
    slug: "notice", language: "en", category: "Education",
    previous: { language: "hi", category: "Purvanchal", tags: "Jaunpur" },
  });
  assert.ok(removed.includes("listing-purvanchal-news"));
  assert.ok(removed.includes("listing-purvanchal-news-jaunpur"));
}

{
  const sealing = listingHtmlCacheTags({
    slug: "gurugram-mcg-sealing-drive",
    language: "en",
    title: "MCG sealing drive in Gurugram markets",
    category: "Gurugram",
  });
  assert.equal(sealing.includes("listing-gurugram-news"), true);
  assert.equal(sealing.includes("listing-gurugram-news-civic-updates"), true);
  assert.equal(sealing.includes("listing-varanasi-news-civic-updates"), false);
  assert.equal(articleRevalidatePaths({
    slug: "gurugram-mcg-sealing-drive",
    language: "en",
    title: "MCG sealing drive in Gurugram markets",
    category: "Gurugram",
  }).includes("/gurugram-news/civic-updates"), false);
}

{
  const lease = listingHtmlCacheTags({
    slug: "gurugram-office-lease",
    language: "en",
    title: "Gurugram office lease signed",
    category: "Gurugram",
  });
  assert.equal(lease.includes("listing-gurugram-news"), true);
  assert.equal(lease.includes("listing-gurugram-news-civic-updates"), false);
}

{
  const hindiPower = listingHtmlCacheTags({
    slug: "gurugram-dhbvn-power-cut",
    language: "hi",
    title: "DHBVN power cut in Gurugram sectors",
    category: "Gurugram",
  });
  assert.deepEqual(hindiPower, ["listing-hindi", "listing-gurugram-news-civic-updates"]);
}

{
  const edited = listingHtmlCacheTags({
    slug: "gurugram-city-note",
    language: "en",
    title: "Gurugram market hours",
    category: "Gurugram",
    previous: {
      language: "en",
      title: "Gurugram traffic diversion",
      category: "Gurugram",
    },
  });
  assert.equal(edited.includes("listing-gurugram-news-civic-updates"), true);
}
