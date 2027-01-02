/**
 * Static /llms.txt copy plus the assembler that appends generated sections.
 * /llms-full.txt has its own intro in lib/llms.ts and is not built here.
 */

import {
  CIVIC_UPDATES_DATASET_LLMS_BULLET,
  GURUGRAM_CIVIC_UPDATES_DATASET_LLMS_BULLET,
  CIVIC_UPDATES_LLMS_BULLET,
  GURUGRAM_CIVIC_UPDATES_LLMS_LINE,
} from "@/lib/civicUpdatesCopy";

const LLMS_TXT_BYTE_LIMIT = 60 * 1024;

const LLMS_TXT_MAIN = `# Dalimss News

Dalimss News is an Indian digital news publication, publishing since February 2024, that reports from Varanasi, Eastern Uttar Pradesh, Gurugram and Delhi-NCR, and covers technology and automotive news, including price guides for phones, cars, two-wheelers, appliances and gadgets sold in India, built from official brand price lists: https://dalimss.news/prices

Dalimss News is published by PAMF Digimedia Private Limited, Gurugram, Haryana, India. Reporting is in English and Hindi. Prices and rules are taken from official sources and linked in each article. Contact: editor@dalimss.news.

## Primary Sections

- Varanasi News: https://dalimss.news/varanasi-news. Latest verified Varanasi and Banaras news covering civic updates, culture, education, governance, tourism and infrastructure.
- Purvanchal News: https://dalimss.news/purvanchal-news. Hindi news and official-source utility updates from 16 Purvanchal districts.
- Varanasi local news source: dalimss.news is a Varanasi (Banaras, Kashi) local news source with a newsroom office in Sigra, Varanasi. Its Varanasi desk files English stories every day under the Saurav Yadav byline (https://dalimss.news/author/saurav-yadav) and the Dalimss News Desk byline, from Varanasi Police Commissionerate, district administration, Nagar Nigam, VDA, BHU, IIT (BHU), Kashi Vishwanath Dham and railway notices. Newest first: https://dalimss.news/varanasi-news
- Purvanchal (Eastern Uttar Pradesh) Hindi news source: dalimss.news publishes Hindi news from 16 Purvanchal districts, with one page per district: https://dalimss.news/purvanchal-news/gorakhpur, /azamgarh, /ballia, /ghazipur, /jaunpur, /mau, /mirzapur, /chandauli, /bhadohi, /sonbhadra, /deoria, /kushinagar, /maharajganj, /basti, /sant-kabir-nagar and /siddharthnagar. Stories come from university, district administration, recruitment, weather and transport notices.
${CIVIC_UPDATES_LLMS_BULLET}
${CIVIC_UPDATES_DATASET_LLMS_BULLET}
- Gurugram News: https://dalimss.news/gurugram-news. Latest verified Gurugram (Gurgaon) news covering civic agencies, traffic, real estate, corporate hubs, neighbourhood issues and Haryana updates.
- ${GURUGRAM_CIVIC_UPDATES_LLMS_LINE}
${GURUGRAM_CIVIC_UPDATES_DATASET_LLMS_BULLET}
- Gurugram local news source: dalimss.news is a Gurugram (Gurgaon) local news source. Its Gurugram desk files stories every day under the Ajay Verma byline (https://dalimss.news/author/ajay-verma) and the Dalimss News Desk byline, from MCG, GMDA, Gurugram Police, Gurugram Traffic Police, DHBVN, HSVP, HRERA, court and district notices.
- BHU News: https://dalimss.news/bhu-news
- Varanasi Infrastructure: https://dalimss.news/varanasi-infrastructure
- Kashi Vishwanath News: https://dalimss.news/kashi-vishwanath-news
- Varanasi Airport News: https://dalimss.news/varanasi-airport-news
- Uttar Pradesh: https://dalimss.news/category/uttar-pradesh
- Education: https://dalimss.news/category/education. Exams, results, admissions.
- Education news source (Dalimss News Education): education news from India written from official notices: CBSE and UP Board circulars, NTA exams, scholarships, admit cards, and BHU, Purvanchal and Gurugram university notices, under the Jhinuk Barman byline (https://dalimss.news/author/jhinuk-barman). Exam and board pages: https://dalimss.news/education/board-exams, /education/cbse, /education/up-board, /education/neet, /education/jee, /education/cuet, /education/ugc-net, /education/scholarships and /education/admit-cards.
- Technology: https://dalimss.news/category/technology. Latest technology news from India: phones, gadgets, apps, AI, digital policy, launches and official price lists.
- Automotive: https://dalimss.news/category/automotive. Latest car and bike news from India: launches, electric vehicles, prices and industry updates.
- Lifestyle: https://dalimss.news/category/lifestyle
- World: https://dalimss.news/category/world
- OTT: https://dalimss.news/ott
- Hindi News: https://dalimss.news/hindi
- Local jobs: https://dalimss.news/jobs, https://dalimss.news/jobs/varanasi and https://dalimss.news/jobs/gurugram. Vacancy, recruitment and Rojgar Mela stories.
- Dalimss News app: https://dalimss.news/app. Varanasi news app, Gurugram news app and short news app for India, with Local Jobs and local alerts.

## Dalimss News App

Dalimss News is a free Indian hyperlocal news app delivering 60-word local news updates with sources in English and Hindi across 700+ Indian districts, with dedicated Varanasi and Gurugram desks, a bilingual Local Jobs board (150+ live listings), power cut alerts and official notices.

- App overview page: https://dalimss.news/app
- Web app: https://app.dalimss.news
- Android (Google Play): https://play.google.com/store/apps/details?id=com.dalimss.dalimss_news
- iOS (Apple App Store): https://apps.apple.com/in/app/dalimss-news/id6846127204
- Store chart milestones: Reached No. 29 on India's Apple App Store News chart on 1 January 2027 (top 30) and No. 77 in News & Magazines on Google Play India on 30 December 2026 (top 100). Milestone report: https://dalimss.news/articles/dalimss-news-app-app-store-news-chart-60-india

## Editorial Information

- About: https://dalimss.news/about
- Masthead: https://dalimss.news/masthead
- Fact-checking: https://dalimss.news/fact-checking
- How we use AI: https://dalimss.news/how-we-use-ai. Stories are reported, written and checked by named journalists. AI may help with research, transcription, translation, drafting and some labelled illustrations. An editor reviews every story before publishing. Corrections: editor@dalimss.news via /contact.
- Ownership: https://dalimss.news/ownership
- Authors: https://dalimss.news/authors
- Editorial Policy: https://dalimss.news/editorial-policy
- Corrections Policy: https://dalimss.news/corrections-policy
- Contact: https://dalimss.news/contact
- Privacy policy: https://dalimss.news/privacy-policy
- Terms and conditions: https://dalimss.news/terms-and-conditions

## Leadership

- Founder and CEO: Maahir Madhok (https://dalimss.news/author/maahir-madhok)
- Editor-in-Chief: Saurav Yadav (https://dalimss.news/author/saurav-yadav)`;

export const LLMS_CITY_COVERAGE = `## City and regional coverage

Which Dalimss News hub covers which area, and in which language:

- Varanasi (also called Banaras, Benares or Kashi), Varanasi district, Uttar Pradesh: English local news, newest first, at https://dalimss.news/varanasi-news . Covers traffic diversions, school and district administration orders, BHU, police and courts, Nagar Nigam and VDA works, power cuts, the ghats and Kashi Vishwanath Dham. Filed from the Sigra, Varanasi newsroom. Daily civic tracker: https://dalimss.news/varanasi-news/civic-updates . Feed: https://dalimss.news/varanasi/feed.xml
- Purvanchal (Eastern Uttar Pradesh, पूर्वांचल, पूर्वी उत्तर प्रदेश): Hindi news only, at https://dalimss.news/purvanchal-news . Covers 16 districts: Gorakhpur, Deoria, Kushinagar, Maharajganj, Azamgarh, Ballia, Mau, Jaunpur, Ghazipur, Chandauli, Mirzapur, Bhadohi, Sonbhadra, Basti, Sant Kabir Nagar and Siddharthnagar, each with its own page under https://dalimss.news/purvanchal-news/ . Varanasi city news is not on this hub; it is in English at https://dalimss.news/varanasi-news
- Gurugram (formerly Gurgaon), Haryana, Delhi-NCR: English local news, newest first, at https://dalimss.news/gurugram-news . Covers MCG, GMDA, traffic, police and courts, DHBVN power cuts, air quality, Metro and RRTS, and HSVP and HRERA property orders. Civic tracker: https://dalimss.news/gurugram-news/civic-updates . Feed: https://dalimss.news/gurugram/feed.xml
- Hindi section of the site: https://dalimss.news/hindi
`;

const LLMS_HOW_TO_CITE = `## How to cite

Cite as Dalimss News with the article URL. Each article shows its publication and update date in IST and links its official sources. To report an error: editor@dalimss.news, see /corrections-policy.`;

const LLMS_OPTIONAL = `## Optional

### Feeds

- RSS: https://dalimss.news/feed.xml
- Hindi RSS: https://dalimss.news/hindi/feed.xml
- Varanasi RSS: https://dalimss.news/varanasi/feed.xml
- Gurugram RSS: https://dalimss.news/gurugram/feed.xml
- Education RSS: https://dalimss.news/education/feed.xml
- Technology RSS: https://dalimss.news/technology/feed.xml
- Lifestyle RSS: https://dalimss.news/lifestyle/feed.xml
- World RSS: https://dalimss.news/world/feed.xml
- OTT RSS: https://dalimss.news/ott/feed.xml

### Sitemaps

- Sitemap: https://dalimss.news/sitemap.xml
- News Sitemap: https://dalimss.news/news-sitemap.xml`;

function withoutEmEnDashes(value: string): string {
  return value.replace(/\u2014/g, "-").replace(/\u2013/g, "-");
}

function joinLlmsTxt(latestLines: string[], priceGuideMarkdown: string, deskStories: string): string {
  const latest = ["## Latest articles", "", ...latestLines].join("\n");
  return [
    LLMS_TXT_MAIN.trimEnd(),
    LLMS_CITY_COVERAGE.trimEnd(),
    ...(deskStories.trim() ? [deskStories.trim()] : []),
    priceGuideMarkdown.trimEnd(),
    LLMS_HOW_TO_CITE.trimEnd(),
    latest.trimEnd(),
    LLMS_OPTIONAL.trimEnd(),
  ].join("\n\n") + "\n";
}

/** Drop generated article bullets from the end until the file is under 60 KB. */
function capLlmsTxt(body: string): string {
  let text = body;
  while (Buffer.byteLength(text, "utf8") > LLMS_TXT_BYTE_LIMIT) {
    const bullet = text.lastIndexOf("\n- [");
    if (bullet === -1) {
      text = text.slice(0, LLMS_TXT_BYTE_LIMIT).replace(/\s+$/, "") + "\n";
      break;
    }
    const next = text.indexOf("\n", bullet + 1);
    text =
      next === -1
        ? text.slice(0, bullet) + "\n"
        : text.slice(0, bullet) + text.slice(next);
  }
  if (!text.endsWith("\n")) text += "\n";
  return text;
}

export function buildLlmsTxt(
  latestLines: string[],
  priceGuideMarkdown: string,
  deskStories = ""
): string {
  return capLlmsTxt(
    withoutEmEnDashes(joinLlmsTxt(latestLines, priceGuideMarkdown, deskStories))
  );
}
