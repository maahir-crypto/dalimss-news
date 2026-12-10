import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  DEV_DEEPAWALI_PRIORITY_FROM_IST,
  DEV_DEEPAWALI_PRIORITY_UNTIL_IST,
  DEV_DEEPAWALI_UNTIL_IST,
  MARGASHIRSHA_PURNIMA_UNTIL_IST,
  PRADOSH_VRAT_UNTIL_IST,
  SANKASHTI_UNTIL_IST,
  TULSI_VIVAH_UNTIL_IST,
  VAIKUNTHA_VRAT_UNTIL_IST,
  canShowSponsoredEndUnit,
  festivalPartnerCtaFor,
  isHardNewsStory,
  isKaalBhairavStory,
  isPartnerEligibleStory,
  isSensitiveStory,
  showDevDeepawaliVaranasiPartner,
  devDeepawaliOverridesPradosh,
  isVaranasiOrFestivalStory,
  nextUpcomingVrat,
  UPCOMING_VRAT_CTAS,
  slugHash,
  timingToolPageForSlug,
  sponsoredEndModeForStory,
  sponsoredEndWindowsForStory,
  pendingVratStartsForStory,
  partnerPageRevalidateSeconds,
  secondsUntilFestivalCtaExpiry,
  sponsoredEndPlacement,
  upcomingVratForStory,
  isVaikunthaEkadashiStory,
} from "./partnerRashifal";
import {
  PartnerEndCard,
  PartnerRashifal,
  PartnerSidebar,
  PartnerSponsoredUnit,
  SPONSORED_END_UNIT_HEIGHT_PX,
  SPONSORED_HARD_NEWS_COPY,
  VRAT_END_CARD_HEIGHT_PX,
  WIDGET_VRAT_ROW_HEIGHT_PX,
} from "../components/PartnerRashifal";

const html = (el: React.ReactElement) => renderToStaticMarkup(el);
const hrefs = (s: string) => Array.from(s.matchAll(/href="([^"]+)"/g)).map((m) => m[1].replace(/&amp;/g, "&"));
const params = (u: string) => Object.fromEntries(new URL(u).searchParams.entries());

const RASHIFAL = { slug: "mesh-rashifal-today", title: "Mesh rashifal today: love and career", category: "Astrology" };
const KUNDLI = { slug: "kundli-matching-guide", title: "Kundli matching guide", category: "Lifestyle" };
const POLITICS = { slug: "bjp-congress-diwali-holiday", title: "BJP and Congress clash over Diwali holiday", category: "Politics" };
const METRO = { slug: "gurugram-metro-extension", title: "Gurugram metro extension gets approval", category: "Gurugram" };
const TECH = { slug: "skoda-kodiaq-150-7", title: "Skoda Kodiaq: 150 kW petrol and 7-speed DSG explained", category: "Automotive" };
const GN = {
  slug: "guru-nanak-jayanti-24-november-2026-date-holiday-guide",
  title: "Guru Nanak Jayanti on 24 November 2026: date, observances and holiday checks",
  category: "Lifestyle",
};
const DD = {
  slug: "dev-deepawali-24-november-2026-varanasi-timings",
  title: "Dev Deepawali on 24 November 2026: Varanasi timings and travel checks",
  category: "Lifestyle",
  tags: "Dev Deepawali, Varanasi, Kartik Purnima",
};

const TULSI_LAST = new Date("2026-11-21T18:29:59.999Z");
const PRADOSH_START = new Date("2026-11-21T18:30:00Z");
const PRADOSH_LAST = new Date("2026-11-22T18:29:59.999Z");
const SANKASHTI_START = new Date("2026-11-22T18:30:00Z");
const SANKASHTI_LAST = new Date("2026-11-27T18:29:59.999Z");
const MG_START = new Date("2026-12-04T18:30:00Z");
const MG_LAST = new Date("2026-12-24T18:29:59.999Z");
const AFTER_ALL = new Date("2026-12-24T18:30:00Z");

describe("sensitive stories get no Pocket Jyotish unit", () => {
  const sensitive = [
    { title: "Three dead after building collapse in Varanasi" },
    { title: "Bus accident on the highway kills 4" },
    { title: "Family tragedy after the flood" },
    { title: "Man dies by suicide", category: "Crime" },
    { title: "Terror attack condemned" },
    { title: "Communal tension in the old city" },
    { title: "Stampede at temple during Kartik Purnima snan kills 2" },
    { title: "Communal tension during Kartik Purnima puja" },
    { title: "युवक की मौत, परिजनों में शोक" },
    { title: "आत्महत्या के मामले में केस" },
    { title: "सांप्रदायिक तनाव के बाद धारा 144" },
    { title: "हादसे में दो घायल" },
    { title: "आग लग गई मंदिर के पास" },
    { title: "Weekly horoscope", category: "Crime" },
    { title: "City brief", category: "Disaster" },
    { title: "City brief", category: "आतंक" },
  ];

  for (const story of sensitive) {
    it(`skips ${story.title} / ${story.category ?? "no category"}`, () => {
      assert.equal(isSensitiveStory(story), true, JSON.stringify(story));
      assert.equal(isHardNewsStory(story), true);
      assert.equal(isPartnerEligibleStory(story), false);
      assert.equal(canShowSponsoredEndUnit(story), false);
      assert.equal(upcomingVratForStory(story, TULSI_LAST), null);
    });
  }

  it("does not treat आगे or अमृतसर as death or fire", () => {
    const ahead = { title: "आगे का राशिफल: मेष राशि", slug: "aage-ka-rashifal" };
    assert.equal(isSensitiveStory(ahead), false);
    assert.equal(isPartnerEligibleStory(ahead), true);
    const amritsar = { title: "अमृतसर में गुरु नानक जयंती की तैयारी", slug: "amritsar-preparations" };
    assert.equal(isSensitiveStory(amritsar), false);
  });
});

describe("hard news gets no Pocket Jyotish unit; soft stories keep one end unit", () => {
  it("politics is hard news, not sensitive, and gets no sponsored unit", () => {
    assert.equal(isHardNewsStory(POLITICS), true);
    assert.equal(isSensitiveStory(POLITICS), false);
    assert.equal(isPartnerEligibleStory(POLITICS), false);
    assert.equal(canShowSponsoredEndUnit(POLITICS), false);
    assert.equal(upcomingVratForStory(POLITICS, TULSI_LAST), null);
  });

  it("transport and civic hard news get no evergreen sponsored unit", () => {
    assert.equal(isHardNewsStory(METRO), true);
    assert.equal(isSensitiveStory(METRO), false);
    assert.equal(isPartnerEligibleStory(METRO), false);
    assert.equal(canShowSponsoredEndUnit(METRO), false);
    const udhna = {
      slug: "varanasi-udhna-special-05115-cantt-nov20-2026",
      title: "Varanasi to Udhna special: Cantt boarding is November 20 at 1:30 am",
      category: "Varanasi",
    };
    const ardee = {
      slug: "gurugram-ardee-city-flyover-underpass-plan-november-18",
      title: "Gurugram Ardee City flyover and underpass plan: Rs 225 crore",
      category: "Gurugram",
    };
    const udyan = {
      slug: "varanasi-shaheed-udyan-sonia-pond-deadlines-nov16-2026",
      title: "Varanasi sets December deadlines for Shaheed Udyan and Sonia pond",
      category: "Varanasi",
    };
    for (const story of [udhna, ardee, udyan]) {
      assert.equal(isHardNewsStory(story), true, JSON.stringify(story));
      assert.equal(canShowSponsoredEndUnit(story), false, JSON.stringify(story));
      assert.equal(isPartnerEligibleStory(story), false, JSON.stringify(story));
    }
  });

  it("an ordinary soft story gets the evergreen end unit and no inline partner card", () => {
    const lifestyle = { slug: "city-cafe-guide", title: "Best cafes in Sector 29", category: "Lifestyle" };
    assert.equal(isHardNewsStory(lifestyle), false);
    assert.equal(isSensitiveStory(lifestyle), false);
    assert.equal(isPartnerEligibleStory(lifestyle), false);
    assert.equal(canShowSponsoredEndUnit(lifestyle), true);
  });

  it("does not add a second end unit on astrology, festival, price or tech lines", () => {
    assert.equal(canShowSponsoredEndUnit(RASHIFAL, { now: TULSI_LAST }), false);
    assert.equal(isPartnerEligibleStory(RASHIFAL), true);
    assert.equal(canShowSponsoredEndUnit(GN, { now: new Date("2026-11-20T06:30:00Z") }), false);
    assert.equal(canShowSponsoredEndUnit(GN, { now: new Date("2026-11-24T18:30:00Z") }), false);
    assert.equal(canShowSponsoredEndUnit(DD, { now: new Date("2026-11-20T06:30:00Z") }), false);
    assert.equal(canShowSponsoredEndUnit(METRO, { hasPriceGuide: true }), false);
    assert.equal(canShowSponsoredEndUnit(TECH, { hasTechAutoLine: true }), false);
    assert.equal(canShowSponsoredEndUnit(TECH, { hasTechAutoLine: false }), true);
  });

  it("places the unit after the body only when editorial copy separates it from the ad", () => {
    assert.equal(sponsoredEndPlacement({ show: false, separatedFromBelowAd: true, hasLatestStories: true }), "none");
    assert.equal(sponsoredEndPlacement({ show: true, separatedFromBelowAd: true, hasLatestStories: false }), "after-body");
    assert.equal(sponsoredEndPlacement({ show: true, separatedFromBelowAd: false, hasLatestStories: true }), "before-related");
    assert.equal(sponsoredEndPlacement({ show: true, separatedFromBelowAd: false, hasLatestStories: false }), "none");
  });
});

describe("upcoming vrat rotation expires at 00:00 IST", () => {
  it("keeps the approved last days", () => {
    assert.equal(TULSI_VIVAH_UNTIL_IST, "2026-11-21");
    assert.equal(PRADOSH_VRAT_UNTIL_IST, "2026-11-22");
    assert.equal(VAIKUNTHA_VRAT_UNTIL_IST, "2026-11-23");
    assert.equal(DEV_DEEPAWALI_UNTIL_IST, "2026-11-24");
    assert.equal(DEV_DEEPAWALI_PRIORITY_FROM_IST, "2026-11-17");
    assert.equal(DEV_DEEPAWALI_PRIORITY_UNTIL_IST, "2026-11-24");
    assert.equal(SANKASHTI_UNTIL_IST, "2026-11-27");
    assert.equal(MARGASHIRSHA_PURNIMA_UNTIL_IST, "2026-12-24");
  });

  it("shows only the next live guide, then the evergreen fallback", () => {
    const vaikunthaLast = new Date("2026-11-23T18:29:59.999Z");
    const devStart = new Date("2026-11-23T18:30:00Z");
    const devLast = new Date("2026-11-24T18:29:59.999Z");
    assert.equal(nextUpcomingVrat(TULSI_LAST)?.id, "tulsi_vivah_2026");
    assert.equal(nextUpcomingVrat(PRADOSH_START)?.id, "pradosh_2026");
    assert.equal(nextUpcomingVrat(PRADOSH_LAST)?.id, "pradosh_2026");
    assert.equal(nextUpcomingVrat(SANKASHTI_START)?.id, "vaikuntha_2026");
    assert.equal(nextUpcomingVrat(vaikunthaLast)?.id, "vaikuntha_2026");
    assert.equal(nextUpcomingVrat(devStart)?.id, "dev_deepawali_2026");
    assert.equal(nextUpcomingVrat(devLast)?.id, "dev_deepawali_2026");
    assert.equal(nextUpcomingVrat(SANKASHTI_LAST)?.id, "sankashti_2026");
    assert.equal(nextUpcomingVrat(MG_START)?.id, "mgpurnima_2026");
    assert.equal(nextUpcomingVrat(MG_LAST)?.id, "mgpurnima_2026");
    assert.equal(nextUpcomingVrat(AFTER_ALL), null);
    assert.equal(nextUpcomingVrat(devStart)?.path, "/dev-deepawali-2026/");
    assert.equal(nextUpcomingVrat(devStart)?.campaign, "dev_deepawali_2026");
    assert.equal(nextUpcomingVrat(vaikunthaLast)?.path, "/vaikuntha-chaturdashi-2026/");
    assert.equal(nextUpcomingVrat(vaikunthaLast)?.campaign, "vaikuntha_2026");
    assert.equal(nextUpcomingVrat(new Date("2026-11-24T18:30:00Z"))?.id, "sankashti_2026");
  });

  it("revalidate hits IST midnight and is hourly when the window is longer", () => {
    const tulsi = nextUpcomingVrat(TULSI_LAST)!;
    assert.equal(secondsUntilFestivalCtaExpiry(tulsi, new Date("2026-11-21T18:00:00Z")), 1800);
    assert.equal(secondsUntilFestivalCtaExpiry(tulsi, PRADOSH_START), 1);
    assert.equal(partnerPageRevalidateSeconds([tulsi], new Date("2026-11-21T18:00:00Z")), 1800);
    assert.equal(partnerPageRevalidateSeconds([tulsi], new Date("2026-11-12T06:30:00Z")), 3600);
    assert.equal(partnerPageRevalidateSeconds([null, undefined]), 3600);
    for (const cta of [
      nextUpcomingVrat(PRADOSH_LAST),
      nextUpcomingVrat(SANKASHTI_LAST),
      nextUpcomingVrat(MG_LAST),
    ]) {
      assert.ok(cta);
      const end = new Date(cta.untilIst + "T18:30:00Z");
      assert.equal(secondsUntilFestivalCtaExpiry(cta, new Date(end.getTime() - 1800 * 1000)), 1800);
      assert.equal(secondsUntilFestivalCtaExpiry(cta, end), 1);
    }
  });

  it("eligible stories take the next guide unless a named festival CTA is already showing", () => {
    assert.equal(upcomingVratForStory(KUNDLI, TULSI_LAST)?.campaign, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(KUNDLI, PRADOSH_START)?.path, "/pradosh-vrat-2026/");
    assert.equal(upcomingVratForStory(KUNDLI, SANKASHTI_START)?.campaign, "vaikuntha_2026");
    assert.equal(upcomingVratForStory(KUNDLI, MG_START)?.campaign, "mgpurnima_2026");
    assert.equal(upcomingVratForStory(KUNDLI, AFTER_ALL), null);
    assert.equal(upcomingVratForStory(DD, new Date("2026-11-20T06:30:00Z")), null);
    assert.equal(upcomingVratForStory(DD, new Date("2026-11-24T18:30:00Z"))?.id, "sankashti_2026");
    const diwali = { slug: "diwali-2026-lakshmi-puja", title: "Diwali 2026 Lakshmi Puja muhurat", category: "Lifestyle" };
    assert.equal(upcomingVratForStory(diwali, new Date("2026-11-06T09:30:00Z")), null);
    assert.equal(upcomingVratForStory(diwali, new Date("2026-11-12T06:30:00Z"))?.id, "tulsi_vivah_2026");
  });
});

describe("sponsored unit and vrat link markup", () => {
  it("reserves 220px, labels Sponsored, and links chat then kundli and rashifal", () => {
    assert.equal(SPONSORED_END_UNIT_HEIGHT_PX, 220);
    for (const lang of ["en", "hi"] as const) {
      for (const tone of ["general", "hard-news"] as const) {
        for (const placement of ["after-body", "before-related"] as const) {
          const markup = html(
            React.createElement(PartnerSponsoredUnit, {
              lang,
              slug: "city-brief",
              tone,
              placement,
            })
          );
          assert.match(markup, /height:220px/);
          assert.match(markup, /min-height:220px/);
          assert.match(markup, /max-height:220px/);
          assert.match(markup, /background-color:#fffbeb/);
          assert.match(markup, /border:2px solid #b45309/);
          assert.ok(markup.includes("Sponsored"));
          if (lang === "hi") assert.ok(markup.includes("प्रायोजित"));
          assert.ok(!/advertisement|ads by/i.test(markup));
          assert.ok(!/<(iframe|img|script|embed|object)\b/i.test(markup));
          assert.ok(!/click here|hurry|don't miss|limited time|today only/i.test(markup));
          assert.ok(!/free-kundli|jyotishi|free call|free ai|free astrologer|free chat/i.test(markup));
          const links = hrefs(markup);
          assert.deepEqual(
            links.map((h) => new URL(h).pathname),
            ["/chat/", "/kundli/", "/rashifal/"]
          );
          for (const link of links) {
            assert.deepEqual(params(link), {
              utm_source: "dalimss_news",
              utm_medium: "ad",
              utm_campaign: "evergreen",
              utm_content: "city-brief",
            });
          }
          const chatText = markup.match(/<a [^>]*\/chat\/[^>]*>[^<]*<\/a>/)?.[0] ?? "";
          assert.match(chatText, /font-bold/);
          assert.ok(!/>\s*Free/i.test(chatText));
          for (const tag of Array.from(markup.matchAll(/<a [^>]*>/g))) {
            assert.ok(tag[0].includes('rel="sponsored noopener"'), tag[0]);
            assert.ok(tag[0].includes('target="_blank"'), tag[0]);
          }
        }
      }
    }
  });

  it("hard-news copy is the neutral sentence and does not name the story", () => {
    const markup = html(
      React.createElement(PartnerSponsoredUnit, {
        lang: "hi",
        slug: "assembly-debate",
        tone: "hard-news",
        placement: "before-related",
      })
    );
    assert.ok(markup.includes(SPONSORED_HARD_NEWS_COPY));
    assert.ok(markup.includes("प्रायोजित"));
    assert.match(markup, /margin-top:48px/);
    assert.equal(
      SPONSORED_HARD_NEWS_COPY,
      "Pocket Jyotish AI Astrologer. 10 questions a day are free. Free kundli and daily rashifal."
    );
    assert.ok(markup.includes(">AI Astrologer<"));
    assert.ok(!/free call|free jyotishi|free astrologer/i.test(markup));
    assert.ok(markup.includes("10 questions a day are free"));
  });

  it("general copy uses the live chat limit and does not call a human astrologer free", () => {
    const en = html(
      React.createElement(PartnerSponsoredUnit, { lang: "en", slug: "city-brief", tone: "general", placement: "after-body" })
    );
    const hi = html(
      React.createElement(PartnerSponsoredUnit, { lang: "hi", slug: "city-brief", tone: "general", placement: "after-body" })
    );
    assert.ok(en.includes("10 questions a day are free"));
    assert.ok(en.includes(">AI Astrologer<"));
    assert.ok(hi.includes("10 सवाल मुफ़्त"));
    assert.ok(hi.includes(">AI ज्योतिषी<"));
    assert.ok(!/free call|free jyotishi|free astrologer|फ्री कॉल|मुफ्त कॉल/i.test(en + hi));
  });

  it("vrat end card, widget and sidebar use ad, widget and sidebar UTMs and sponsored rel", () => {
    const slug = RASHIFAL.slug;
    const end = html(React.createElement(PartnerEndCard, { lang: "en", slug, upcomingVratId: "tulsi_vivah_2026" }));
    const side = html(React.createElement(PartnerSidebar, { lang: "hi", slug, upcomingVratId: "tulsi_vivah_2026" }));
    const widget = html(
      React.createElement(PartnerRashifal, { sign: "mesh", lang: "en", slug, upcomingVratId: "tulsi_vivah_2026" })
    );
    assert.match(end, new RegExp(`height:${VRAT_END_CARD_HEIGHT_PX}px`));
    assert.match(end, /min-height:148px/);
    assert.match(end, /max-height:148px/);
    assert.ok(end.includes("Sponsored"));
    assert.ok(end.includes("Tulsi Vivah 2026 guide"));
    assert.ok(!end.includes("/rashifal/") && !end.includes("/milan/"));
    assert.deepEqual(params(hrefs(end)[0]), {
      utm_source: "dalimss_news",
      utm_medium: "ad",
      utm_campaign: "tulsi_vivah_2026",
      utm_content: slug,
    });
    assert.equal(new URL(hrefs(end)[0]).pathname, "/tulsi-vivah-2026/");

    const sideLinks = hrefs(side);
    const vratSide = sideLinks.find((h) => new URL(h).pathname === "/tulsi-vivah-2026/")!;
    const kundliSide = sideLinks.find((h) => new URL(h).pathname === "/kundli/")!;
    assert.deepEqual(params(vratSide), {
      utm_source: "dalimss_news",
      utm_medium: "sidebar",
      utm_campaign: "tulsi_vivah_2026",
      utm_content: slug,
    });
    assert.equal(params(kundliSide).utm_campaign, "partner_evergreen");
    assert.equal(params(kundliSide).utm_medium, "sidebar");
    assert.ok(side.includes("प्रायोजित"));
    assert.ok(!/free-kundli/i.test(side));

    assert.match(widget, new RegExp(`height:${WIDGET_VRAT_ROW_HEIGHT_PX}px`));
    assert.match(widget, /height:440px/);
    const widgetVrat = hrefs(widget).find((h) => h.includes("tulsi-vivah-2026"))!;
    assert.deepEqual(params(widgetVrat), {
      utm_source: "dalimss_news",
      utm_medium: "widget",
      utm_campaign: "tulsi_vivah_2026",
      utm_content: slug,
    });
    for (const markup of [end, side, widget]) {
      assert.ok(!/advertisement|ads by|click here/i.test(markup));
      for (const tag of Array.from(markup.matchAll(/<a [^>]*>/g))) {
        assert.ok(tag[0].includes('rel="sponsored noopener"'), tag[0]);
        assert.ok(tag[0].includes('target="_blank"'));
      }
    }
  });

  it("a named festival CTA still wins, and expiry falls back to evergreen links", () => {
    const both = html(
      React.createElement(PartnerEndCard, {
        lang: "en",
        slug: "s",
        festivalCtaId: "govardhan_2026",
        upcomingVratId: "tulsi_vivah_2026",
      })
    );
    assert.ok(both.includes("/govardhan-puja-2026/"));
    assert.ok(!both.includes("tulsi-vivah-2026"));
    assert.ok(both.includes("Partner"));
    const expired = html(React.createElement(PartnerEndCard, { lang: "en", slug: "s", upcomingVratId: null }));
    assert.ok(expired.includes("/rashifal/") && expired.includes("/milan/"));
    assert.ok(!expired.includes("tulsi-vivah-2026"));
  });

  it("never links to /free-kundli/", () => {
    const files = [
      new URL("./partnerRashifal.ts", import.meta.url),
      new URL("../components/PartnerRashifal.tsx", import.meta.url),
      new URL("../pages/articles/[slug].tsx", import.meta.url),
    ];
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      assert.equal(src.includes("free-kundli"), false, String(file));
    }
  });
});

describe("Vaikuntha and Dev Deepawali windows and priority", () => {
  const NOV16_LAST = new Date("2026-11-16T18:29:59.999Z");
  const NOV17_START = new Date("2026-11-16T18:30:00Z");
  const NOV17 = new Date("2026-11-17T06:30:00Z");
  const NOV22 = new Date("2026-11-22T06:30:00Z");
  const NOV23_LAST = new Date("2026-11-23T18:29:59.999Z");
  const NOV24_START = new Date("2026-11-23T18:30:00Z");
  const NOV24 = new Date("2026-11-24T06:30:00Z");
  const NOV24_LAST = new Date("2026-11-24T18:29:59.999Z");
  const NOV25_START = new Date("2026-11-24T18:30:00Z");
  const TULSI = { slug: "tulsi-vivah-2026-muhurat", title: "Tulsi Vivah 2026 muhurat", category: "Lifestyle" };
  const VARANASI = {
    slug: "dashashwamedh-ghat-aarti-timings",
    title: "Dashashwamedh Ghat aarti timings in Varanasi",
    category: "Lifestyle",
    tags: "Varanasi, aarti, guide",
  };
  const OTHER_DEV = {
    slug: "dev-deepawali-2026-kashi-ghat-guide",
    title: "Dev Deepawali 2026 ghat guide for Varanasi",
    category: "Lifestyle",
    tags: "Dev Deepawali, Varanasi",
  };

  it("tells Varanasi and festival stories apart from a plain rashifal", () => {
    assert.equal(isVaranasiOrFestivalStory(RASHIFAL), false);
    assert.equal(isVaranasiOrFestivalStory(TULSI), true);
    assert.equal(isVaranasiOrFestivalStory(VARANASI), true);
    assert.equal(isVaranasiOrFestivalStory(OTHER_DEV), true);
    assert.equal(isVaranasiOrFestivalStory(METRO), false);
  });

  it("Dev Deepawali replaces Pradosh only from 17 Nov through 24 Nov IST", () => {
    assert.equal(devDeepawaliOverridesPradosh(TULSI, NOV16_LAST), false);
    assert.equal(devDeepawaliOverridesPradosh(TULSI, NOV17_START), true);
    assert.equal(devDeepawaliOverridesPradosh(VARANASI, NOV22), true);
    assert.equal(devDeepawaliOverridesPradosh(RASHIFAL, NOV22), false);
    assert.equal(devDeepawaliOverridesPradosh(TULSI, NOV24_LAST), true);
    assert.equal(devDeepawaliOverridesPradosh(TULSI, NOV25_START), false);
  });

  it("keeps Tulsi through 21 Nov, then swaps only Pradosh on Varanasi and festival stories", () => {
    assert.equal(upcomingVratForStory(TULSI, NOV17)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(VARANASI, NOV17)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(KUNDLI, NOV22)?.id, "pradosh_2026");
    assert.equal(upcomingVratForStory(KUNDLI, NOV22)?.path, "/pradosh-vrat-2026/");
    assert.equal(upcomingVratForStory(TULSI, NOV22)?.id, "dev_deepawali_2026");
    assert.equal(upcomingVratForStory(VARANASI, NOV22)?.path, "/dev-deepawali-2026/");
    assert.equal(upcomingVratForStory(VARANASI, NOV22)?.campaign, "dev_deepawali_2026");
    assert.equal(upcomingVratForStory(OTHER_DEV, NOV22)?.id, "dev_deepawali_2026");
  });

  it("shows Vaikuntha through 23 Nov IST and Dev Deepawali through 24 Nov IST", () => {
    assert.equal(nextUpcomingVrat(NOV23_LAST)?.id, "vaikuntha_2026");
    assert.equal(upcomingVratForStory(KUNDLI, NOV23_LAST)?.path, "/vaikuntha-chaturdashi-2026/");
    assert.equal(upcomingVratForStory(VARANASI, NOV23_LAST)?.id, "vaikuntha_2026");
    assert.equal(nextUpcomingVrat(NOV24_START)?.id, "dev_deepawali_2026");
    assert.equal(upcomingVratForStory(KUNDLI, NOV24)?.id, "dev_deepawali_2026");
    assert.equal(upcomingVratForStory(VARANASI, NOV24_LAST)?.id, "dev_deepawali_2026");
    assert.equal(nextUpcomingVrat(NOV25_START)?.id, "sankashti_2026");
    assert.equal(upcomingVratForStory(KUNDLI, NOV25_START)?.id, "sankashti_2026");
  });

  it("revalidate follows the guide that is actually showing", () => {
    const dev = upcomingVratForStory(VARANASI, NOV22)!;
    assert.equal(dev.untilIst, "2026-11-24");
    assert.equal(partnerPageRevalidateSeconds([dev], NOV22), 3600);
    assert.equal(secondsUntilFestivalCtaExpiry(dev, new Date("2026-11-24T18:00:00Z")), 1800);
    assert.equal(secondsUntilFestivalCtaExpiry(dev, NOV25_START), 1);
    const vaikuntha = upcomingVratForStory(KUNDLI, NOV23_LAST)!;
    assert.equal(vaikuntha.untilIst, "2026-11-23");
    assert.equal(secondsUntilFestivalCtaExpiry(vaikuntha, new Date("2026-11-23T18:00:00Z")), 1800);
    assert.equal(secondsUntilFestivalCtaExpiry(vaikuntha, NOV24_START), 1);
    assert.equal(partnerPageRevalidateSeconds([vaikuntha], new Date("2026-11-23T18:00:00Z")), 1800);
  });

  it("keeps the exact-slug Vaikuntha links-only CTA and does not add a second unit", () => {
    for (const now of [NOV17, NOV22, NOV24, NOV24_LAST]) {
      assert.equal(upcomingVratForStory(DD, now), null, now.toISOString());
      assert.equal(canShowSponsoredEndUnit(DD, { now }), false);
      const cta = festivalPartnerCtaFor(DD, now);
      assert.equal(cta?.id, "vaikuntha_2026");
      assert.equal(cta?.linksOnly, true);
      assert.equal(cta?.path, "/vaikuntha-chaturdashi-2026/");
      assert.equal(cta?.untilIst, "2026-11-24");
      const end = html(
        React.createElement(PartnerEndCard, {
          lang: "en",
          slug: DD.slug,
          festivalCtaId: cta!.id,
          upcomingVratId: "dev_deepawali_2026",
        })
      );
      const links = hrefs(end);
      assert.equal(links.length, 1);
      assert.equal(new URL(links[0]).pathname, "/vaikuntha-chaturdashi-2026/");
      assert.equal(params(links[0]).utm_campaign, "vaikuntha_2026");
      assert.equal(params(links[0]).utm_content, DD.slug);
      assert.ok(!end.includes("dev-deepawali-2026"));
      assert.ok(!/\bfree\b/i.test(end));
    }
    assert.equal(festivalPartnerCtaFor(DD, NOV25_START), null);
    assert.equal(upcomingVratForStory(DD, NOV25_START)?.id, "sankashti_2026");
  });

  it("vrat guide cards are not called free and a story has one end unit", () => {
    const card = html(
      React.createElement(PartnerEndCard, { lang: "en", slug: "s", upcomingVratId: "dev_deepawali_2026" })
    );
    assert.ok(card.includes("Dev Deepawali 2026 guide"));
    assert.ok(card.includes("Sponsored"));
    assert.ok(!/\bfree\b/i.test(card));
    assert.equal(hrefs(card).length, 1);
    for (const story of [RASHIFAL, TULSI, VARANASI, OTHER_DEV, DD, METRO, POLITICS]) {
      for (const now of [NOV17, NOV22, NOV24, NOV25_START, AFTER_ALL]) {
        assert.equal(Boolean(canShowSponsoredEndUnit(story, { now }) && upcomingVratForStory(story, now)), false);
      }
    }
  });
});

describe("article template keeps the house ad away from AdSense", () => {
  const src = readFileSync(new URL("../pages/articles/[slug].tsx", import.meta.url), "utf8");

  it("does not move the in-article or below-article AdSense slots", () => {
    assert.ok(src.includes("rehypeAdSlots({ after: [3, 7] })"));
    assert.ok(src.includes("NEXT_PUBLIC_ADSENSE_SLOT_INARTICLE_1"));
    assert.ok(src.includes("NEXT_PUBLIC_ADSENSE_SLOT_INARTICLE_2"));
    assert.ok(src.includes("NEXT_PUBLIC_ADSENSE_SLOT_BELOW_ARTICLE"));
    assert.ok(src.includes('name="below-article"'));
    const bodyClose = src.indexOf("</ReactMarkdown>");
    const below = src.indexOf('name="below-article"');
    assert.ok(src.indexOf("NEXT_PUBLIC_ADSENSE_SLOT_INARTICLE_1") < bodyClose);
    assert.ok(below > bodyClose);
  });

  it("puts the sponsored unit after the body or before related, never beside an ad slot", () => {
    const bodyClose = src.lastIndexOf("</ReactMarkdown>");
    const afterBody = src.indexOf('placement="after-body"');
    const author = src.indexOf("<AuthorBox");
    const below = src.indexOf('name="below-article"');
    const latest = src.indexOf("<LatestStories");
    const beforeRelated = src.indexOf('placement="before-related"');
    const related = src.indexOf("<RelatedArticles");
    assert.ok(bodyClose < afterBody && afterBody < author && author < below);
    assert.ok(below < latest && latest < beforeRelated && beforeRelated < related);
    assert.ok(!src.slice(bodyClose, afterBody).includes("<AdSlot"));
    assert.ok(!src.slice(latest, related).includes("<AdSlot"));
    assert.ok(src.includes("const showPartnerPlacements = partner.show && !linksOnlyCta;"));
    assert.ok(src.includes("const inlineTestOn = showPartnerPlacements &&"));
    assert.equal(src.split("<PartnerInlineCard").length - 1, 1);
    assert.equal(src.split("<PartnerSponsoredUnit").length - 1, 2);
    assert.equal(src.split('placement="after-body"').length - 1, 1);
    assert.equal(src.split('placement="before-related"').length - 1, 1);
  });
});

describe("new guide rotation and Sponsored end windows", () => {
  const NOV14 = new Date("2026-11-14T06:30:00Z");
  const NOV16_LAST = new Date("2026-11-16T18:29:59.999Z");
  const NOV17 = new Date("2026-11-16T18:30:00Z");
  const NOV20_LAST = new Date("2026-11-20T18:29:59.999Z");
  const NOV21 = new Date("2026-11-20T18:30:00Z");
  const CHHATH = { slug: "chhath-puja-guide", title: "Chhath Puja dates", category: "Lifestyle" };
  const GENERAL_CHHATH = { slug: "chhath-holiday-debate", title: "Minister announces Chhath holiday", category: "Politics" };
  const SENSITIVE_CHHATH = { ...CHHATH, title: "Chhath ghat accident" };

  it("matches Chhath metadata only, through 16 Nov IST inclusive", () => {
    for (const story of [CHHATH, { title: "छठ पूजा" }, { tags: "Chhath" }, { category: "छठ" }, { slug: "chhath-guide" }]) {
      for (const now of [NOV14, NOV16_LAST]) {
        assert.equal(upcomingVratForStory(story, now)?.id, "chhath_2026");
      }
      assert.equal(upcomingVratForStory(story, NOV17)?.id, "tulsi_vivah_2026");
    }
    const tulsi = { title: "Tulsi Vivah guide" };
    assert.equal(upcomingVratForStory(tulsi, NOV14)?.id, "tulsi_vivah_2026");
    assert.equal(nextUpcomingVrat(NOV14)?.id, "tulsi_vivah_2026");
    assert.equal(nextUpcomingVrat(NOV14, CHHATH)?.id, "chhath_2026");
    assert.equal(nextUpcomingVrat(NOV14, METRO)?.id, "tulsi_vivah_2026");
  });

  it("restricts Vrishchika to astrology metadata and keeps the rotation sorted", () => {
    for (const story of [RASHIFAL, { title: "Today's horoscope" }, { tags: "panchang" }, { title: "संक्रांति पंचांग" }]) {
      assert.equal(upcomingVratForStory(story, NOV16_LAST)?.id, "vrishchika_sankranti_2026");
    }
    for (const story of [{ tags: "panchang" }, { title: "संक्रांति पंचांग" }, { title: "Sankranti panchang" }]) {
      assert.equal(upcomingVratForStory(story, NOV17)?.id, "tulsi_vivah_2026");
    }
    for (const story of [RASHIFAL, { title: "Today's horoscope" }, { title: "Zodiac week" }]) {
      assert.equal(upcomingVratForStory(story, NOV17)?.id, "rashifal_2027");
    }
    for (const title of ["Diwali puja guide", "Tulsi Vivah guide", "Varanasi ghat aarti timings"]) {
      assert.equal(upcomingVratForStory({ title }, NOV14)?.id, "tulsi_vivah_2026");
    }
    assert.deepEqual(UPCOMING_VRAT_CTAS.map((c) => c.untilIst), UPCOMING_VRAT_CTAS.map((c) => c.untilIst).sort());
    for (const [now, id] of [
      ["2026-11-28T06:30:00Z", "kaal_bhairav_2026"],
      ["2026-12-01T18:29:59.999Z", "kaal_bhairav_2026"],
      ["2026-12-01T18:30:00Z", "utpanna_ekadashi_2026"],
      ["2026-12-02T06:30:00Z", "utpanna_ekadashi_2026"],
      ["2026-12-04T18:29:59.999Z", "utpanna_ekadashi_2026"],
      ["2026-12-04T18:30:00Z", "mgpurnima_2026"],
      ["2026-12-05T06:30:00Z", "mgpurnima_2026"],
    ]) {
      assert.equal(nextUpcomingVrat(new Date(now))?.id, id);
      assert.equal(upcomingVratForStory(KUNDLI, new Date(now))?.id, id);
    }
  });

  it("keeps sensitive and hard-news Chhath stories out; soft Chhath keeps the partner guide", () => {
    assert.equal(canShowSponsoredEndUnit(SENSITIVE_CHHATH, { now: NOV14 }), false);
    assert.equal(upcomingVratForStory(SENSITIVE_CHHATH, NOV14), null);
    assert.equal(sponsoredEndModeForStory(SENSITIVE_CHHATH, NOV14), null);
    assert.equal(sponsoredEndModeForStory(CHHATH, NOV14), null);
    assert.equal(isHardNewsStory(GENERAL_CHHATH), true);
    assert.equal(canShowSponsoredEndUnit(GENERAL_CHHATH, { now: NOV14 }), false);
    assert.equal(upcomingVratForStory(GENERAL_CHHATH, NOV14), null);
    assert.equal(sponsoredEndModeForStory(GENERAL_CHHATH, NOV16_LAST), null);
    assert.equal(upcomingVratForStory(CHHATH, NOV14)?.id, "chhath_2026");
    for (const lang of ["en", "hi"] as const) {
      const markup = html(React.createElement(PartnerSponsoredUnit, {
        lang, slug: CHHATH.slug, tone: "general", placement: "after-body", mode: "chhath",
      }));
      assert.ok(markup.includes(lang === "hi" ? "छठ पूजा 2026 तिथि और पूजा समय" : "Chhath Puja 2026 dates and puja timings"));
      assert.equal(new URL(hrefs(markup)[0]).pathname, "/chhath-puja-2026/");
      assert.deepEqual(params(hrefs(markup)[0]), {
        utm_source: "dalimss_news", utm_medium: "ad", utm_campaign: "chhath2026", utm_content: CHHATH.slug,
      });
      assert.ok(markup.includes("Sponsored"));
      assert.match(markup, /height:220px;min-height:220px;max-height:220px/);
      assert.equal(hrefs(markup).length, 3);
    }
  });

  it("splits soft lifestyle stories by slug parity and reverts on 21 Nov; hard news gets no mode", () => {
    const variants = new Set();
    for (const slug of ["city-brief", "city-brief-2", "cafe-notes", "weekend-guide"]) {
      const story = { slug, title: "City lifestyle update", category: "Lifestyle" };
      const expected = slugHash(slug) % 2 === 0 ? "a" : "b";
      variants.add(expected);
      assert.equal(isHardNewsStory(story), false);
      assert.equal(sponsoredEndModeForStory(story, NOV14), expected);
      assert.equal(sponsoredEndModeForStory(story, NOV20_LAST), expected);
      assert.equal(sponsoredEndModeForStory(story, NOV21), "a");
      for (const lang of ["hi", "en"] as const) {
        const markup = html(React.createElement(PartnerSponsoredUnit, {
          lang, slug, tone: "general", placement: "before-related", mode: expected,
        }));
        const links = hrefs(markup);
        const timing = expected === "b" ? timingToolPageForSlug(slug) : null;
        assert.equal(links.length, 3);
        assert.deepEqual(links.map((h) => new URL(h).pathname), expected === "a"
          ? ["/chat/", "/kundli/", "/rashifal/"] : [timing!.path, "/rahu-kaal/", "/kundli/"]);
        for (const [i, href] of Array.from(links.entries())) {
          assert.deepEqual(params(href), {
            utm_source: "dalimss_news", utm_medium: "ad", utm_content: slug,
            utm_campaign: expected === "b" && i === 0 ? timing!.campaign : expected === "b" && i === 1 ? "rahukaal" : "evergreen",
          });
        }
        assert.match(markup, /height:220px;min-height:220px;max-height:220px/);
        assert.match(markup, /-webkit-line-clamp:3/);
        if (expected === "b" && timing!.path === "/hora/") {
          assert.ok(markup.includes(lang === "hi"
            ? "आज का होरा और राहु काल अपने शहर के लिए देखें, Pocket Jyotish पर"
            : "See today&#x27;s Hora and Rahu Kaal for your city on Pocket Jyotish"));
          assert.ok(markup.includes(lang === "hi" ? "आज का होरा" : "Today&#x27;s Hora"));
          assert.equal(/\bfree\b|मुफ़्त|मुफ्त/i.test(lang === "hi"
            ? "आज का होरा और राहु काल अपने शहर के लिए देखें, Pocket Jyotish पर"
            : "See today's Hora and Rahu Kaal for your city on Pocket Jyotish"), false);
        } else if (expected === "b") {
          assert.ok(markup.includes(lang === "hi"
            ? "आज का शुभ चौघड़िया और राहु काल अपने शहर के लिए देखें, Pocket Jyotish (मुफ़्त)"
            : "See today&#x27;s Choghadiya and Rahu Kaal for your city on Pocket Jyotish (free tools)"));
        }
        for (const anchor of Array.from(markup.matchAll(/<a [^>]*>([^<]*)<\/a>/g))) {
          assert.match(anchor[0], /rel="sponsored noopener"/);
          assert.match(anchor[0], /target="_blank"/);
          if (anchor[0].includes("/chat/")) assert.ok(!/free|मुफ़्त|मुफ्त/i.test(anchor[1]));
        }
        assert.ok(!/free chat|free jyotishi|free human astrologer/i.test(markup));
      }
    }
    assert.equal(variants.size, 2);
    for (const story of [
      { slug: "assembly-debate", title: "Assembly debate", category: "Politics" },
      { slug: "metro-update", title: "Metro update", category: "Gurugram" },
    ]) {
      assert.equal(isHardNewsStory(story), true, JSON.stringify(story));
      assert.equal(sponsoredEndModeForStory(story, NOV14), null, JSON.stringify(story));
    }
  });

  it("rotates Hora with Choghadiya inside the timing-tools arm", () => {
    const pages = new Set<string>();
    let horaSlug = "";
    for (let n = 0; n < 80; n += 1) {
      const slug = `timing-tools-${n}`;
      if (slugHash(slug) % 2 !== 1) continue;
      const page = timingToolPageForSlug(slug);
      assert.equal(timingToolPageForSlug(slug).path, page.path);
      assert.ok(page.path === "/choghadiya/" || page.path === "/hora/", page.path);
      assert.equal(page.campaign, page.path === "/hora/" ? "hora" : "choghadiya");
      pages.add(page.path);
      if (page.path === "/hora/" && !horaSlug) horaSlug = slug;
    }
    assert.ok(pages.has("/hora/"));
    assert.ok(pages.has("/choghadiya/"));
    assert.ok(horaSlug);
    for (const lang of ["en", "hi"] as const) {
      const markup = html(React.createElement(PartnerSponsoredUnit, {
        lang, slug: horaSlug, tone: "general", placement: "after-body", mode: "b",
      }));
      const links = hrefs(markup);
      assert.equal(new URL(links[0]).pathname, "/hora/");
      assert.deepEqual(params(links[0]), {
        utm_source: "dalimss_news", utm_medium: "ad", utm_campaign: "hora", utm_content: horaSlug,
      });
      assert.match(markup, /rel="sponsored noopener"/);
      assert.ok(markup.includes("Sponsored"));
      assert.ok(markup.includes(lang === "hi" ? "आज का होरा" : "Today&#x27;s Hora"));
      assert.match(markup, /height:220px;min-height:220px;max-height:220px/);
      assert.equal(links.length, 3);
    }
    const chat = html(React.createElement(PartnerSponsoredUnit, {
      lang: "en", slug: "city-brief", tone: "general", placement: "after-body", mode: "a",
    }));
    assert.equal(hrefs(chat).some((href) => href.includes("/hora/")), false);
  });

  it("gives every new guide full partner UTMs", () => {
    for (const id of ["chhath_2026", "vrishchika_sankranti_2026", "kaal_bhairav_2026", "utpanna_ekadashi_2026"]) {
      const cta = UPCOMING_VRAT_CTAS.find((c) => c.id === id)!;
      for (const lang of ["en", "hi"] as const) {
        const markup = html(React.createElement(PartnerEndCard, { lang, slug: "guide-story", upcomingVratId: id }));
        assert.equal(hrefs(markup).length, 1);
        assert.equal(new URL(hrefs(markup)[0]).pathname, cta.path);
        assert.deepEqual(params(hrefs(markup)[0]), {
          utm_source: "dalimss_news", utm_medium: "ad", utm_content: "guide-story", utm_campaign: cta.campaign,
        });
        assert.ok(markup.includes(cta.text[lang].endCard));
      }
    }
  });

  it("caps ISR at the Chhath and A/B IST midnight boundaries", () => {
    const chhathNow = new Date("2026-11-16T18:00:00Z");
    const testNow = new Date("2026-11-20T18:00:00Z");
    // Soft Chhath that is not partner-eligible only via hard-news exclusion used to
    // drive the Sponsored Chhath mode; hard news now gets no unit. Soft lifestyle
    // stories still carry the A/B end-unit window through 20 Nov IST.
    const softLife = { slug: "city-brief", title: "Weekend city notes", category: "Lifestyle" };
    assert.equal(canShowSponsoredEndUnit(softLife, { now: chhathNow }), true);
    assert.equal(sponsoredEndModeForStory(softLife, chhathNow), slugHash(softLife.slug) % 2 === 1 ? "b" : "a");
    assert.equal(partnerPageRevalidateSeconds(sponsoredEndWindowsForStory(softLife, testNow), testNow), 1800);
    for (const story of [METRO, POLITICS, GENERAL_CHHATH]) {
      assert.deepEqual(sponsoredEndWindowsForStory(story, testNow), []);
      assert.equal(partnerPageRevalidateSeconds(sponsoredEndWindowsForStory(story, testNow), testNow), 3600);
      assert.deepEqual(sponsoredEndWindowsForStory(story, NOV21), []);
    }
    for (const story of [CHHATH, RASHIFAL]) {
      assert.equal(partnerPageRevalidateSeconds([upcomingVratForStory(story, chhathNow)], chhathNow), 1800);
    }
    assert.deepEqual(sponsoredEndWindowsForStory(SENSITIVE_CHHATH, chhathNow), []);
    const src = readFileSync(new URL("../pages/articles/[slug].tsx", import.meta.url), "utf8");
    assert.ok(src.includes("sponsoredEndMode: sponsoredEndModeForStory(article, partnerNow)"));
    assert.ok(src.includes("...sponsoredEndWindowsForStory(article, partnerNow)"));
    assert.ok(src.includes("...pendingVratStartsForStory(article, partnerNow)"));
    assert.equal(src.split('mode={sponsoredEndMode ?? "a"}').length - 1, 2);
  });
});

describe("Rashifal 2027, Kharmas, Saphala and Lohri guides", () => {
  const NOV14 = new Date("2026-11-14T06:30:00Z");
  const NOV16_LAST = new Date("2026-11-16T18:29:59.999Z");
  const NOV17 = new Date("2026-11-16T18:30:00Z");
  const DEC2 = new Date("2026-12-02T06:30:00Z");
  const DEC4_LAST = new Date("2026-12-04T18:29:59.999Z");
  const DEC4_LATE = new Date("2026-12-04T18:00:00Z");
  const DEC5 = new Date("2026-12-04T18:30:00Z");
  const JAN3_LAST = new Date("2027-01-03T18:29:59.999Z");
  const JAN4 = new Date("2027-01-03T18:30:00Z");
  const JAN14_LAST = new Date("2027-01-14T18:29:59.999Z");
  const JAN15 = new Date("2027-01-14T18:30:00Z");
  const JAN15_LAST = new Date("2027-01-15T18:29:59.999Z");
  const JAN16 = new Date("2027-01-15T18:30:00Z");
  const JAN31_LAST = new Date("2027-01-31T18:29:59.999Z");
  const FEB1 = new Date("2027-01-31T18:30:00Z");

  const WEDDING = { slug: "vivah-muhurat-2026", title: "Vivah muhurat 2026 dates", category: "Lifestyle" };
  const WEDDING_NEWS = { slug: "celebrity-wedding-mumbai", title: "Celebrity wedding in Mumbai", category: "Entertainment" };
  const WEDDING_HI = { slug: "shaadi-muhurat", title: "शादी का मुहूर्त", category: "Lifestyle" };
  const SENSITIVE_WEDDING = { slug: "dowry-death-after-wedding", title: "Dowry death after the wedding", category: "Crime" };
  const EKADASHI = { slug: "pausha-ekadashi-2026", title: "Pausha Ekadashi vrat", category: "Lifestyle" };
  const EKADASHI_RASHI = { slug: "pausha-rashifal", title: "Pausha Ekadashi rashifal", category: "Astrology" };
  const LOHRI = { slug: "lohri-2027-date", title: "Lohri 2027 date", category: "Lifestyle" };
  const PONGAL = { slug: "pongal-2027", title: "Pongal 2027", category: "Lifestyle" };
  const MAKAR = { slug: "makar-sankranti-2027", title: "Makar Sankranti 2027", category: "Lifestyle" };
  const TULSI = { slug: "tulsi-vivah-2026-muhurat", title: "Tulsi Vivah 2026 muhurat", category: "Lifestyle" };
  const RASHI_NEWS = { slug: "minister-rashifal-remark", title: "Minister comments on the rashifal", category: "Politics" };
  const CHHATH_WEDDING = { slug: "chhath-wedding-holiday", title: "Minister announces Chhath and wedding holiday", category: "Politics" };

  const utm = (medium: string, campaign: string, slug: string) => ({
    utm_source: "dalimss_news",
    utm_medium: medium,
    utm_campaign: campaign,
    utm_content: slug,
  });

  it("keeps Vrishchika on a rashifal story through 16 Nov and switches on 17 Nov", () => {
    assert.equal(upcomingVratForStory(RASHIFAL, NOV14)?.id, "vrishchika_sankranti_2026");
    assert.equal(upcomingVratForStory(RASHIFAL, NOV16_LAST)?.path, "/vrishchika-sankranti-2026/");
    assert.equal(upcomingVratForStory(RASHIFAL, NOV17)?.id, "rashifal_2027");
    assert.equal(upcomingVratForStory(RASHIFAL, NOV17)?.path, "/rashifal-2027/");
    assert.equal(upcomingVratForStory(RASHIFAL, NOV17)?.campaign, "rashifal_2027");
    assert.equal(upcomingVratForStory({ title: "राशिफल आज" }, NOV17)?.id, "rashifal_2027");
    assert.equal(upcomingVratForStory({ title: "Astrology class timetable" }, NOV17)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(RASHIFAL, JAN31_LAST)?.id, "rashifal_2027");
    assert.equal(upcomingVratForStory(RASHIFAL, FEB1), null);
  });

  it("shows Kharmas on an eligible wedding story and in the end unit, off on 15 Jan", () => {
    assert.equal(isPartnerEligibleStory(WEDDING), true);
    assert.equal(upcomingVratForStory(WEDDING, NOV14)?.id, "kharmas_2026");
    assert.equal(upcomingVratForStory(WEDDING, NOV14)?.path, "/kharmas-2026/");
    assert.equal(upcomingVratForStory(WEDDING, NOV14)?.campaign, "kharmas_2026");
    assert.equal(upcomingVratForStory(WEDDING_HI, NOV14)?.id, "kharmas_2026");
    assert.equal(upcomingVratForStory({ title: "Kharmas 2026 vivah dates", category: "Festivals" }, JAN14_LAST)?.id, "kharmas_2026");
    assert.equal(upcomingVratForStory(WEDDING, JAN15), null);
    assert.equal(canShowSponsoredEndUnit(WEDDING, { now: NOV14 }), false);
    assert.equal(sponsoredEndModeForStory(WEDDING, NOV14), null);

    assert.equal(isPartnerEligibleStory(WEDDING_NEWS), false);
    assert.equal(canShowSponsoredEndUnit(WEDDING_NEWS, { now: NOV14 }), true);
    assert.equal(sponsoredEndModeForStory(WEDDING_NEWS, NOV14), "kharmas");
    assert.equal(sponsoredEndModeForStory(WEDDING_NEWS, JAN14_LAST), "kharmas");
    assert.equal(sponsoredEndModeForStory(WEDDING_NEWS, JAN15), "a");
    // Politics + Chhath/wedding is hard news: no sponsored end unit.
    assert.equal(isHardNewsStory(CHHATH_WEDDING), true);
    assert.equal(sponsoredEndModeForStory(CHHATH_WEDDING, NOV16_LAST), null);
    assert.equal(sponsoredEndModeForStory(CHHATH_WEDDING, NOV17), null);

    for (const lang of ["en", "hi"] as const) {
      const markup = html(React.createElement(PartnerSponsoredUnit, {
        lang, slug: WEDDING_NEWS.slug, tone: "general", placement: "after-body", mode: "kharmas",
      }));
      const links = hrefs(markup);
      assert.equal(links.length, 3);
      assert.deepEqual(links.map((h) => new URL(h).pathname), ["/kharmas-2026/", "/kundli/", "/rashifal/"]);
      assert.deepEqual(params(links[0]), utm("ad", "kharmas_2026", WEDDING_NEWS.slug));
      assert.equal(params(links[1]).utm_campaign, "evergreen");
      assert.equal(params(links[2]).utm_campaign, "evergreen");
      assert.ok(markup.includes(lang === "hi" ? "खरमास 2026 तिथियां और अंतिम विवाह मुहूर्त" : "Kharmas 2026 dates and last vivah muhurat"));
      assert.ok(markup.includes("Sponsored"));
      assert.match(markup, /height:220px;min-height:220px;max-height:220px/);
      assert.match(markup, /-webkit-line-clamp:3/);
      assert.ok(!markup.includes("/chat/"));
      assert.ok(!/advertisement|click here|—/i.test(markup));
    }
  });

  it("gives a sensitive wedding story no widget and no end unit", () => {
    assert.equal(isSensitiveStory(SENSITIVE_WEDDING), true);
    assert.equal(upcomingVratForStory(SENSITIVE_WEDDING, NOV14), null);
    assert.equal(canShowSponsoredEndUnit(SENSITIVE_WEDDING, { now: NOV14 }), false);
    assert.equal(sponsoredEndModeForStory(SENSITIVE_WEDDING, NOV14), null);
    assert.equal(upcomingVratForStory({ title: "Wedding crime leaves one dead" }, NOV14), null);
    assert.equal(canShowSponsoredEndUnit({ title: "Wedding crime leaves one dead" }, { now: NOV14 }), false);
  });

  it("keeps Utpanna on an Ekadashi story through 4 Dec, then Saphala, off on 4 Jan", () => {
    assert.equal(upcomingVratForStory(EKADASHI, DEC2)?.id, "utpanna_ekadashi_2026");
    assert.equal(upcomingVratForStory(EKADASHI, DEC4_LAST)?.id, "utpanna_ekadashi_2026");
    assert.equal(upcomingVratForStory(EKADASHI, DEC5)?.id, "saphala_ekadashi_2027");
    assert.equal(upcomingVratForStory(EKADASHI, DEC5)?.path, "/saphala-ekadashi-2027/");
    assert.equal(upcomingVratForStory(EKADASHI, DEC5)?.campaign, "saphala_2027");
    assert.equal(upcomingVratForStory({ title: "विष्णु एकादशी", category: "Lifestyle" }, DEC5)?.id, "saphala_ekadashi_2027");
    assert.equal(upcomingVratForStory(EKADASHI, JAN3_LAST)?.id, "saphala_ekadashi_2027");
    assert.equal(upcomingVratForStory(EKADASHI, JAN4), null);
    const saphala = UPCOMING_VRAT_CTAS.find((c) => c.id === "saphala_ekadashi_2027")!;
    assert.equal(saphala.fromIst, "2026-12-05");
    assert.equal(saphala.untilIst, "2027-01-03");
  });

  it("shows Lohri and Makar Sankranti through 15 Jan and is off on 16 Jan", () => {
    assert.equal(upcomingVratForStory(LOHRI, NOV14)?.id, "lohri_sankranti_2027");
    assert.equal(upcomingVratForStory(LOHRI, NOV14)?.path, "/lohri-makar-sankranti-2027/");
    assert.equal(upcomingVratForStory(LOHRI, NOV14)?.campaign, "lohri_sankranti_2027");
    assert.equal(upcomingVratForStory(PONGAL, NOV17)?.id, "lohri_sankranti_2027");
    assert.equal(upcomingVratForStory({ title: "लोहड़ी 2027" }, NOV17)?.id, "lohri_sankranti_2027");
    assert.equal(upcomingVratForStory(MAKAR, NOV14)?.id, "vrishchika_sankranti_2026");
    assert.equal(upcomingVratForStory(MAKAR, NOV17)?.id, "lohri_sankranti_2027");
    assert.equal(upcomingVratForStory({ title: "मकर संक्रांति 2027" }, NOV17)?.id, "lohri_sankranti_2027");
    assert.equal(upcomingVratForStory(LOHRI, JAN15_LAST)?.id, "lohri_sankranti_2027");
    assert.equal(upcomingVratForStory(LOHRI, JAN16), null);
  });

  it("leaves a non-matching eligible story on the general rotation", () => {
    assert.equal(upcomingVratForStory(TULSI, NOV14)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory({ title: "तुलसी विवाह 2026", category: "Lifestyle" }, NOV14)?.id, "tulsi_vivah_2026");
    assert.equal(nextUpcomingVrat(NOV14)?.id, "tulsi_vivah_2026");
    assert.equal(nextUpcomingVrat(NOV14, TULSI)?.id, "tulsi_vivah_2026");
  });

  it("puts full UTMs on widget, sidebar and end card, and does not call the chat free", () => {
    const cases = [
      ["rashifal_2027", RASHIFAL.slug],
      ["kharmas_2026", WEDDING.slug],
      ["saphala_ekadashi_2027", EKADASHI.slug],
      ["lohri_sankranti_2027", LOHRI.slug],
    ] as const;
    for (const [id, slug] of cases) {
      const cta = UPCOMING_VRAT_CTAS.find((c) => c.id === id)!;
      const end = html(React.createElement(PartnerEndCard, { lang: "en", slug, upcomingVratId: id }));
      const side = html(React.createElement(PartnerSidebar, { lang: "hi", slug, upcomingVratId: id }));
      const widget = html(React.createElement(PartnerRashifal, { sign: "mesh", lang: "en", slug, upcomingVratId: id }));
      assert.equal(new URL(hrefs(end)[0]).pathname, cta.path);
      assert.deepEqual(params(hrefs(end)[0]), utm("ad", cta.campaign, slug));
      const sideGuide = hrefs(side).find((h) => new URL(h).pathname === cta.path)!;
      assert.deepEqual(params(sideGuide), utm("sidebar", cta.campaign, slug));
      const widgetGuide = hrefs(widget).find((h) => h.includes(cta.path))!;
      assert.deepEqual(params(widgetGuide), utm("widget", cta.campaign, slug));
      assert.ok(end.includes(cta.text.en.endCard));
      assert.ok(side.includes(cta.text.hi.sidebarBody));
      for (const markup of [end, side, widget]) {
        assert.ok(!/advertisement|click here|—/.test(markup));
        for (const anchor of Array.from(markup.matchAll(/<a [^>]*>([^<]*)<\/a>/g))) {
          assert.match(anchor[0], /rel="sponsored noopener"/);
          assert.match(anchor[0], /target="_blank"/);
          if (anchor[0].includes("/chat/")) assert.ok(!/free|मुफ़्त|मुफ्त/i.test(anchor[1]));
        }
      }
    }
    const rashifalSide = html(React.createElement(PartnerSidebar, { lang: "en", slug: RASHIFAL.slug, upcomingVratId: "rashifal_2027" }));
    assert.ok(rashifalSide.includes("See the Rashifal 2027 guide on our partner site."));
    // Politics + rashifal is hard news: no sponsored end unit. A bare rashifal
    // story is partner-eligible instead, so the Sponsored rashifal mode is only
    // exercised here via the component (UTMs unchanged).
    assert.equal(isHardNewsStory(RASHI_NEWS), true);
    assert.equal(canShowSponsoredEndUnit(RASHI_NEWS, { now: NOV14 }), false);
    assert.equal(sponsoredEndModeForStory(RASHI_NEWS, NOV14), null);
    assert.equal(sponsoredEndModeForStory(RASHI_NEWS, JAN31_LAST), null);
    assert.equal(sponsoredEndModeForStory(RASHIFAL, NOV17), null);
    const rashifalNews = html(React.createElement(PartnerSponsoredUnit, {
      lang: "en", slug: RASHI_NEWS.slug, tone: "hard-news", placement: "before-related", mode: "rashifal",
    }));
    const newsLinks = hrefs(rashifalNews);
    assert.deepEqual(newsLinks.map((h) => new URL(h).pathname), ["/rashifal-2027/", "/kundli/", "/rashifal/"]);
    assert.deepEqual(params(newsLinks[0]), utm("ad", "rashifal_2027", RASHI_NEWS.slug));
    assert.ok(rashifalNews.includes("Rashifal 2027 for all 12 signs"));
    assert.ok(!rashifalNews.includes("/chat/"));
    assert.equal(hrefs(rashifalNews).length, 3);
  });

  it("expires ISR at each new untilIst midnight and at the Saphala start", () => {
    const kharmasLate = new Date("2027-01-14T18:00:00Z");
    const saphalaLate = new Date("2027-01-03T18:00:00Z");
    assert.equal(partnerPageRevalidateSeconds(sponsoredEndWindowsForStory(WEDDING_NEWS, kharmasLate), kharmasLate), 1800);
    assert.deepEqual(sponsoredEndWindowsForStory(RASHI_NEWS, new Date("2027-01-31T18:00:00Z")), []);
    assert.equal(partnerPageRevalidateSeconds([upcomingVratForStory(EKADASHI, saphalaLate)], saphalaLate), 1800);
    assert.equal(partnerPageRevalidateSeconds([upcomingVratForStory(LOHRI, new Date("2027-01-15T18:00:00Z"))], new Date("2027-01-15T18:00:00Z")), 1800);
    assert.equal(upcomingVratForStory(EKADASHI_RASHI, DEC4_LATE)?.id, "rashifal_2027");
    assert.equal(partnerPageRevalidateSeconds([upcomingVratForStory(EKADASHI_RASHI, DEC4_LATE)], DEC4_LATE), 3600);
    assert.deepEqual(pendingVratStartsForStory(EKADASHI_RASHI, DEC4_LATE), [{ untilIst: "2026-12-04" }]);
    assert.equal(
      partnerPageRevalidateSeconds(
        [upcomingVratForStory(EKADASHI_RASHI, DEC4_LATE), ...pendingVratStartsForStory(EKADASHI_RASHI, DEC4_LATE)],
        DEC4_LATE
      ),
      1800
    );
    assert.deepEqual(pendingVratStartsForStory(EKADASHI, DEC5), []);
    assert.deepEqual(pendingVratStartsForStory(SENSITIVE_WEDDING, DEC2), []);
    assert.deepEqual(pendingVratStartsForStory(TULSI, DEC2), []);
  });
});

describe("story-matched Jagaddhatri, Karthigai, vrat and December guides", () => {
  const NOV17 = new Date("2026-11-17T06:30:00Z");
  const NOV18_LAST = new Date("2026-11-18T18:29:59.999Z");
  const NOV19 = new Date("2026-11-18T18:30:00Z");
  const NOV23_LAST = new Date("2026-11-23T18:29:59.999Z");
  const NOV24 = new Date("2026-11-23T18:30:00Z");
  const NOV24_LAST = new Date("2026-11-24T18:29:59.999Z");
  const NOV25 = new Date("2026-11-24T18:30:00Z");
  const NOV26_LAST = new Date("2026-11-26T18:29:59.999Z");
  const NOV27 = new Date("2026-11-26T18:30:00Z");
  const NOV30_LAST = new Date("2026-11-30T18:29:59.999Z");
  const DEC1 = new Date("2026-11-30T18:30:00Z");
  const DEC5 = new Date("2026-12-05T06:30:00Z");
  const DEC9_LAST = new Date("2026-12-09T18:29:59.999Z");
  const DEC10 = new Date("2026-12-09T18:30:00Z");
  const DEC14_LAST = new Date("2026-12-14T18:29:59.999Z");
  const DEC15 = new Date("2026-12-14T18:30:00Z");
  const DEC15_NOON = new Date("2026-12-15T06:30:00Z");
  const DEC20_LAST = new Date("2026-12-20T18:29:59.999Z");
  const DEC21 = new Date("2026-12-20T18:30:00Z");

  const TULSI = { slug: "tulsi-vivah-2026-muhurat", title: "Tulsi Vivah 2026 muhurat", category: "Lifestyle" };
  const JAG = { slug: "jagaddhatri-puja-2026", title: "Jagaddhatri Puja 2026", category: "Lifestyle" };
  const KARTHIGAI = { slug: "karthigai-deepam-2026", title: "Karthigai Deepam 2026", category: "Lifestyle" };
  const SOMVAR = { slug: "somvar-vrat-vidhi", title: "Somvar Vrat vidhi", category: "Lifestyle" };
  const GURUVAR = { slug: "guruvar-vrat-vidhi", title: "Guruvar Vrat vidhi", category: "Lifestyle" };
  const RAM_SITA = { slug: "ram-sita-vivah-2026", title: "Ram-Sita Vivah 2026", category: "Lifestyle" };
  const GITA = { slug: "gita-jayanti-2026", title: "Gita Jayanti 2026", category: "Lifestyle" };
  const MOKSHADA = { slug: "mokshada-ekadashi-2026", title: "Mokshada Ekadashi 2026", category: "Lifestyle" };

  const utm = (medium: string, campaign: string, slug: string) => ({
    utm_source: "dalimss_news",
    utm_medium: medium,
    utm_campaign: campaign,
    utm_content: slug,
  });

  it("keeps the rotation sorted, with the new guides on their exact paths", () => {
    assert.deepEqual(
      UPCOMING_VRAT_CTAS.map((c) => c.id),
      [
        "chhath_2026",
        "vrishchika_sankranti_2026",
        "jagaddhatri_2026",
        "akshaya_navami_2026",
        "tulsi_vivah_2026",
        "dev_uthani_ekadashi_2026",
        "pradosh_2026",
        "somvar_vrat_nov_2026",
        "vaikuntha_2026",
        "karthigai_deepam_2026",
        "dev_deepawali_2026",
        "guru_nanak_jayanti_2026",
        "bhishma_panchak_2026",
        "guruvar_vrat_nov_2026",
        "sankashti_2026",
        "kaal_bhairav_2026",
        "utpanna_ekadashi_2026",
        "vivah_panchami_2026",
        "vaikuntha_ekadashi_2026",
        "mokshada_ekadashi_2026",
        "mgpurnima_2026",
        "margashirsha_month_2026",
        "december_vrat_2026",
        "saphala_ekadashi_2027",
        "kharmas_2026",
        "lohri_sankranti_2027",
        "rashifal_2027",
        "griha_pravesh_2027",
      ]
    );
    assert.deepEqual(UPCOMING_VRAT_CTAS.map((c) => c.untilIst), [...UPCOMING_VRAT_CTAS.map((c) => c.untilIst)].sort());
    const expectGuide = (id: string, path: string, fromIst?: string) => {
      const cta = UPCOMING_VRAT_CTAS.find((c) => c.id === id)!;
      assert.equal(cta.path, path);
      assert.equal(cta.campaign, id);
      assert.equal(cta.fromIst, fromIst);
      assert.equal(cta.text.en.sidebarBody, `See the ${cta.text.en.endCard} on our partner site.`);
      assert.equal(cta.text.hi.sidebarBody, `${cta.text.hi.endCard} हमारी पार्टनर साइट पर देखें.`);
      assert.equal(cta.text.en.sidebarLink, cta.text.en.endCard);
      assert.equal(cta.text.hi.sidebarLink, cta.text.hi.endCard);
      for (const lang of ["en", "hi"] as const) {
        const blob = Object.values(cta.text[lang]).join("\n");
        assert.equal(blob.includes("—"), false);
        assert.equal(/\bfree\b|मुफ्त|मुफ़्त|advertisement|click here/i.test(blob), false);
      }
    };
    expectGuide("jagaddhatri_2026", "/jagaddhatri-puja-2026/");
    expectGuide("karthigai_deepam_2026", "/karthigai-deepam-2026/");
    expectGuide("somvar_vrat_nov_2026", "/somvar-vrat/");
    expectGuide("guruvar_vrat_nov_2026", "/guruvar-vrat/");
    expectGuide("vivah_panchami_2026", "/vivah-panchami-2026/", "2026-12-01");
    expectGuide("vaikuntha_ekadashi_2026", "/vaikuntha-ekadashi-2026/");
    expectGuide("mokshada_ekadashi_2026", "/mokshada-ekadashi-2026/", "2026-12-10");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "jagaddhatri_2026")!.untilIst, "2026-11-18");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "karthigai_deepam_2026")!.untilIst, "2026-11-24");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "somvar_vrat_nov_2026")!.untilIst, "2026-11-23");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "guruvar_vrat_nov_2026")!.untilIst, "2026-11-26");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "vivah_panchami_2026")!.untilIst, "2026-12-14");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "mokshada_ekadashi_2026")!.untilIst, "2026-12-20");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "jagaddhatri_2026")!.text.en.endCard, "Jagaddhatri Puja 2026 guide");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "jagaddhatri_2026")!.text.hi.endCard, "जगद्धात्री पूजा 2026 गाइड");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "karthigai_deepam_2026")!.text.hi.endCard, "कार्तिगई दीपम 2026 गाइड");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "somvar_vrat_nov_2026")!.text.en.endCard, "Somvar Vrat vidhi guide");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "somvar_vrat_nov_2026")!.text.hi.endCard, "सोमवार व्रत विधि गाइड");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "guruvar_vrat_nov_2026")!.text.en.endCard, "Guruvar Vrat vidhi guide");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "guruvar_vrat_nov_2026")!.text.hi.endCard, "गुरुवार व्रत विधि गाइड");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "vivah_panchami_2026")!.text.hi.endCard, "विवाह पंचमी 2026 गाइड");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "mokshada_ekadashi_2026")!.text.en.endCard, "Mokshada Ekadashi and Gita Jayanti 2026 guide");
    assert.equal(UPCOMING_VRAT_CTAS.find((c) => c.id === "mokshada_ekadashi_2026")!.text.hi.endCard, "मोक्षदा एकादशी और गीता जयंती 2026 गाइड");
    const vaikuntha = UPCOMING_VRAT_CTAS.find((c) => c.id === "vaikuntha_ekadashi_2026")!;
    assert.equal(vaikuntha.untilIst, "2026-12-20");
    assert.equal(vaikuntha.text.en.sidebarTitle, "Vaikuntha Ekadashi 2026");
    assert.equal(vaikuntha.text.hi.sidebarTitle, "वैकुंठ एकादशी 2026");
    assert.equal(vaikuntha.text.hi.endCard, "वैकुंठ एकादशी 2026 गाइड");
  });

  it("shows each guide only on a matching story inside its IST window", () => {
    for (const story of [JAG, { title: "Jagadhatri 2026" }, { title: "जगद्धात्री पूजा" }, { slug: "jagaddhatri-date" }]) {
      assert.equal(isPartnerEligibleStory(story), true, JSON.stringify(story));
      assert.equal(upcomingVratForStory(story, NOV17)?.id, "jagaddhatri_2026");
      assert.equal(upcomingVratForStory(story, NOV18_LAST)?.path, "/jagaddhatri-puja-2026/");
      assert.equal(upcomingVratForStory(story, NOV19)?.id, "tulsi_vivah_2026");
    }
    for (const story of [
      KARTHIGAI,
      { title: "Kartigai Deepam" },
      { title: "Tiruvannamalai Deepam 2026" },
      { title: "कार्तिगई दीपम" },
      { slug: "karthigai-deepam-2026" },
    ]) {
      assert.equal(upcomingVratForStory(story, NOV17)?.id, "karthigai_deepam_2026");
      assert.equal(upcomingVratForStory(story, NOV24_LAST)?.campaign, "karthigai_deepam_2026");
      assert.equal(upcomingVratForStory(story, NOV25)?.id, "sankashti_2026");
    }
    for (const story of [
      SOMVAR,
      { title: "Somwar Vrat" },
      { title: "Monday vrat" },
      { title: "Monday fast" },
      { title: "सोमवार व्रत" },
      { slug: "somvar-vrat" },
    ]) {
      assert.equal(isPartnerEligibleStory(story), true, JSON.stringify(story));
      assert.equal(upcomingVratForStory(story, NOV17)?.id, "somvar_vrat_nov_2026");
      assert.equal(upcomingVratForStory(story, NOV23_LAST)?.path, "/somvar-vrat/");
      assert.equal(upcomingVratForStory(story, NOV24)?.id, "dev_deepawali_2026");
    }
    for (const story of [
      GURUVAR,
      { title: "Brihaspativar Vrat" },
      { title: "Thursday vrat" },
      { title: "Thursday fast" },
      { title: "गुरुवार व्रत" },
      { title: "बृहस्पतिवार व्रत" },
      { slug: "guruvar-vrat" },
    ]) {
      assert.equal(isPartnerEligibleStory(story), true, JSON.stringify(story));
      assert.equal(upcomingVratForStory(story, NOV17)?.id, "guruvar_vrat_nov_2026");
      assert.equal(upcomingVratForStory(story, NOV26_LAST)?.campaign, "guruvar_vrat_nov_2026");
      assert.equal(upcomingVratForStory(story, NOV27)?.id, "sankashti_2026");
    }
  });

  it("leaves a non-matching festival story on the existing rotation", () => {
    assert.equal(upcomingVratForStory(TULSI, NOV17)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory({ title: "तुलसी विवाह 2026", category: "Lifestyle" }, NOV17)?.id, "tulsi_vivah_2026");
    assert.equal(nextUpcomingVrat(NOV17)?.id, "tulsi_vivah_2026");
    assert.equal(nextUpcomingVrat(NOV17, TULSI)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(KUNDLI, NOV17)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(RASHIFAL, NOV17)?.id, "rashifal_2027");
    assert.equal(upcomingVratForStory(TULSI, DEC5)?.id, "mgpurnima_2026");
    assert.equal(upcomingVratForStory({ title: "तुलसी विवाह 2026", category: "Lifestyle" }, DEC5)?.id, "mgpurnima_2026");
    assert.equal(nextUpcomingVrat(DEC5)?.id, "mgpurnima_2026");
    assert.equal(upcomingVratForStory({ title: "Pausha Ekadashi vrat", category: "Lifestyle" }, DEC15_NOON)?.id, "saphala_ekadashi_2027");
  });

  it("does not treat monday, thursday, wedding, temple, or Tamil Nadu as the named guides", () => {
    const monday = { slug: "monday-market", title: "Monday market prices", category: "Gurugram" };
    const thursday = { slug: "thursday-traffic", title: "Thursday traffic update", category: "Gurugram" };
    const wedding = { slug: "celebrity-wedding-photos", title: "Celebrity wedding photos", category: "Entertainment" };
    const temple = { slug: "old-temple-renovation", title: "Old temple renovation", category: "Gurugram" };
    const tamil = { slug: "tamil-nadu-temple-fair", title: "Tamil Nadu temple fair", category: "Festivals" };
    const mondayPuja = { slug: "monday-puja-timings", title: "Monday puja timings", category: "Lifestyle" };
    const thursdayFestival = { slug: "thursday-special", title: "Thursday special", category: "Festivals" };
    const tiru = { slug: "tiruvannamalai-roads", title: "Tiruvannamalai roads", category: "Lifestyle" };
    const kuru = { slug: "kurukshetra-fair", title: "Kurukshetra fair", category: "Festivals" };
    const gitaWord = { slug: "gita-class", title: "Gita class notes", category: "Lifestyle" };
    for (const story of [monday, thursday, wedding, temple, tiru, gitaWord]) {
      assert.equal(isPartnerEligibleStory(story), false, JSON.stringify(story));
      assert.equal(upcomingVratForStory(story, NOV17), null);
      assert.equal(upcomingVratForStory(story, DEC5), null);
    }
    assert.equal(upcomingVratForStory(mondayPuja, NOV23_LAST)?.id, "vaikuntha_2026");
    assert.equal(upcomingVratForStory(thursdayFestival, NOV26_LAST)?.id, "sankashti_2026");
    assert.equal(upcomingVratForStory(tamil, NOV24_LAST)?.id, "dev_deepawali_2026");
    assert.equal(upcomingVratForStory(kuru, DEC15_NOON)?.id, "mgpurnima_2026");
    const weddingMuhurat = { slug: "wedding-muhurat-december", title: "Wedding muhurat in December", category: "Lifestyle" };
    assert.equal(upcomingVratForStory(weddingMuhurat, DEC5)?.id, "kharmas_2026");
    assert.equal(upcomingVratForStory(wedding, DEC5), null);
  });

  it("lets Vivah Panchami beat Kharmas only from 1 Dec through 14 Dec IST", () => {
    for (const story of [
      RAM_SITA,
      { title: "Ram Sita Vivah", slug: "ram-sita-vivah" },
      { title: "Sita Vivah 2026" },
      { title: "Vivah Panchami 2026" },
      { title: "Janakpur celebrations", category: "Lifestyle" },
      { title: "विवाह पंचमी" },
      { title: "राम सीता विवाह" },
      { title: "सीता विवाह" },
      { title: "जनकपुर" },
    ]) {
      assert.equal(isPartnerEligibleStory(story), true, JSON.stringify(story));
      assert.notEqual(upcomingVratForStory(story, NOV30_LAST)?.id, "vivah_panchami_2026");
      assert.equal(upcomingVratForStory(story, DEC1)?.id, "vivah_panchami_2026");
      assert.equal(upcomingVratForStory(story, DEC5)?.path, "/vivah-panchami-2026/");
      assert.equal(upcomingVratForStory(story, DEC5)?.campaign, "vivah_panchami_2026");
      assert.equal(upcomingVratForStory(story, DEC14_LAST)?.id, "vivah_panchami_2026");
      assert.notEqual(upcomingVratForStory(story, DEC15)?.id, "vivah_panchami_2026");
    }
    assert.equal(upcomingVratForStory(RAM_SITA, NOV30_LAST)?.id, "kharmas_2026");
    assert.equal(upcomingVratForStory(RAM_SITA, DEC5)?.id, "vivah_panchami_2026");
    assert.equal(upcomingVratForStory(RAM_SITA, DEC15)?.id, "kharmas_2026");
    assert.equal(upcomingVratForStory({ title: "विवाह पंचमी 2026" }, DEC15)?.id, "kharmas_2026");
    assert.equal(upcomingVratForStory({ title: "Janakpur celebrations", category: "Lifestyle" }, NOV17)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory({ title: "Janakpur celebrations", category: "Lifestyle" }, DEC15)?.id, "mgpurnima_2026");
  });

  it("lets Mokshada beat Saphala only from 10 Dec through 20 Dec IST", () => {
    for (const story of [
      GITA,
      { title: "Geeta Jayanti 2026" },
      { title: "Gita discourse" },
      { title: "Gita discourses at Kurukshetra" },
      { title: "Kurukshetra Gita" },
      { title: "मोक्षदा एकादशी" },
      { title: "गीता जयंती" },
      { slug: "mokshada-ekadashi-2026" },
      { title: "Gurugram Gita video entries close December 14, festival dates set", tags: "Gita Mahotsav" },
      { slug: "international-gita-mahotsav-2026-dates" },
      { title: "गीता महोत्सव 2026" },
    ]) {
      assert.equal(isPartnerEligibleStory(story), true, JSON.stringify(story));
      assert.notEqual(upcomingVratForStory(story, DEC9_LAST)?.id, "mokshada_ekadashi_2026");
      assert.equal(upcomingVratForStory(story, DEC10)?.id, "mokshada_ekadashi_2026");
      assert.equal(upcomingVratForStory(story, DEC15_NOON)?.path, "/mokshada-ekadashi-2026/");
      assert.equal(upcomingVratForStory(story, DEC15_NOON)?.campaign, "mokshada_ekadashi_2026");
      assert.equal(upcomingVratForStory(story, DEC20_LAST)?.id, "mokshada_ekadashi_2026");
      assert.notEqual(upcomingVratForStory(story, DEC21)?.id, "mokshada_ekadashi_2026");
    }
    const gitaEkadashi = { slug: "gita-jayanti-ekadashi", title: "Gita Jayanti Ekadashi 2026", category: "Lifestyle" };
    assert.equal(upcomingVratForStory(gitaEkadashi, DEC5)?.id, "saphala_ekadashi_2027");
    assert.equal(upcomingVratForStory(gitaEkadashi, DEC15_NOON)?.id, "mokshada_ekadashi_2026");
    assert.equal(upcomingVratForStory(GITA, DEC15_NOON)?.id, "mokshada_ekadashi_2026");
    assert.notEqual(upcomingVratForStory(GITA, DEC15_NOON)?.id, "saphala_ekadashi_2027");
    assert.equal(upcomingVratForStory(MOKSHADA, DEC15_NOON)?.id, "mokshada_ekadashi_2026");
    assert.equal(upcomingVratForStory(MOKSHADA, DEC21)?.id, "saphala_ekadashi_2027");
    assert.equal(upcomingVratForStory(gitaEkadashi, DEC21)?.id, "saphala_ekadashi_2027");
    assert.equal(upcomingVratForStory(GITA, DEC9_LAST)?.id, "mgpurnima_2026");
  });

  it("gives Vaikuntha Ekadashi its guide through 20 Dec IST, then the open rotation", () => {
    const story = {
      slug: "vaikuntha-ekadashi-20-december-2026-ttd-edip-tickets",
      title: "Vaikuntha Ekadashi 2026: TTD e-DIP tickets",
      category: "Lifestyle",
    };
    const phrases = [
      story,
      { title: "Vaikuntha Ekadashi 2026", category: "Lifestyle" },
      { slug: "vaikuntha-ekadashi-2026", category: "Lifestyle" },
      { title: "Vaikunta Ekadasi", category: "Lifestyle" },
      { title: "Vaikuntha Dwara opens", category: "Lifestyle" },
      { title: "Vaikunta Dwara", category: "Lifestyle" },
      { title: "Mukkoti Ekadashi", category: "Lifestyle" },
      { title: "वैकुंठ एकादशी 2026", category: "Lifestyle" },
    ];
    for (const item of phrases) {
      assert.equal(isVaikunthaEkadashiStory(item), true, JSON.stringify(item));
      assert.equal(isPartnerEligibleStory(item), true, JSON.stringify(item));
      assert.equal(upcomingVratForStory(item, DEC15_NOON)?.id, "vaikuntha_ekadashi_2026", JSON.stringify(item));
      assert.equal(upcomingVratForStory(item, DEC20_LAST)?.path, "/vaikuntha-ekadashi-2026/");
      assert.equal(upcomingVratForStory(item, DEC20_LAST)?.campaign, "vaikuntha_ekadashi_2026");
      assert.notEqual(upcomingVratForStory(item, DEC21)?.id, "vaikuntha_ekadashi_2026", JSON.stringify(item));
    }
    assert.equal(upcomingVratForStory(story, DEC15_NOON)?.id, "vaikuntha_ekadashi_2026");
    assert.notEqual(upcomingVratForStory(story, DEC15_NOON)?.id, "saphala_ekadashi_2027");
    assert.notEqual(upcomingVratForStory(story, DEC15_NOON)?.id, "mokshada_ekadashi_2026");
    assert.equal(upcomingVratForStory(story, DEC21)?.id, "saphala_ekadashi_2027");
    assert.equal(upcomingVratForStory({ title: "Vaikuntha Ekadashi 2026", category: "Lifestyle" }, DEC21)?.id, "saphala_ekadashi_2027");
    const both = {
      slug: "vaikuntha-ekadashi-and-mokshada",
      title: "Vaikuntha Ekadashi and Mokshada Ekadashi",
      category: "Lifestyle",
    };
    assert.equal(upcomingVratForStory(both, DEC15_NOON)?.id, "vaikuntha_ekadashi_2026");
    assert.notEqual(upcomingVratForStory(both, DEC15_NOON)?.id, "mokshada_ekadashi_2026");
    assert.equal(isVaikunthaEkadashiStory({ title: "Vaikuntha" }), false);
    assert.equal(isVaikunthaEkadashiStory({ title: "Vaikuntha Chaturdashi", slug: "vaikuntha-chaturdashi-2026" }), false);
    const chaturdashi = {
      slug: "vaikuntha-chaturdashi-2026",
      title: "Vaikuntha Chaturdashi 2026",
      category: "Lifestyle",
    };
    assert.notEqual(upcomingVratForStory(chaturdashi, DEC15_NOON)?.id, "vaikuntha_ekadashi_2026");
    assert.notEqual(upcomingVratForStory(chaturdashi, DEC20_LAST)?.id, "vaikuntha_ekadashi_2026");
    const hardNews = {
      slug: "vaikuntha-ekadashi-police-probe",
      title: "Vaikuntha Ekadashi police probe",
      category: "Lifestyle",
    };
    assert.equal(isHardNewsStory(hardNews), true);
    assert.equal(isPartnerEligibleStory(hardNews), false);
    assert.equal(upcomingVratForStory(hardNews, DEC15_NOON), null);
    assert.equal(upcomingVratForStory(hardNews, DEC20_LAST), null);
    assert.equal(canShowSponsoredEndUnit(hardNews, { now: DEC15_NOON }), false);
  });

  it("gives a sensitive matching story no partner unit", () => {
    const stories = [
      { slug: "jagaddhatri-stampede", title: "Jagaddhatri Puja stampede kills two", category: "Lifestyle" },
      { slug: "karthigai-fire", title: "Karthigai Deepam fire kills devotees", category: "Lifestyle" },
      { slug: "ram-sita-vivah-death", title: "Death at the Ram Sita vivah", category: "Lifestyle" },
      { slug: "gita-jayanti-riot", title: "Gita Jayanti riot injures devotees", category: "Lifestyle" },
    ];
    for (const story of stories) {
      assert.equal(isSensitiveStory(story), true, story.slug);
      assert.equal(isPartnerEligibleStory(story), false);
      assert.equal(upcomingVratForStory(story, NOV17), null);
      assert.equal(upcomingVratForStory(story, DEC5), null);
      assert.equal(upcomingVratForStory(story, DEC15_NOON), null);
      assert.equal(canShowSponsoredEndUnit(story, { now: DEC15_NOON }), false);
      assert.equal(sponsoredEndModeForStory(story, DEC15_NOON), null);
    }
  });

  it("puts full widget, sidebar and end-card UTMs on every new guide", () => {
    for (const id of [
      "jagaddhatri_2026",
      "karthigai_deepam_2026",
      "somvar_vrat_nov_2026",
      "guruvar_vrat_nov_2026",
      "vivah_panchami_2026",
      "mokshada_ekadashi_2026",
      "vaikuntha_ekadashi_2026",
    ] as const) {
      const cta = UPCOMING_VRAT_CTAS.find((c) => c.id === id)!;
      const slug = `${id}-story`;
      const end = html(React.createElement(PartnerEndCard, { lang: "en", slug, upcomingVratId: id }));
      const side = html(React.createElement(PartnerSidebar, { lang: "hi", slug, upcomingVratId: id }));
      const widget = html(React.createElement(PartnerRashifal, { sign: "mesh", lang: "en", slug, upcomingVratId: id }));
      assert.equal(hrefs(end).length, 1);
      assert.equal(new URL(hrefs(end)[0]).pathname, cta.path);
      assert.deepEqual(params(hrefs(end)[0]), utm("ad", id, slug));
      assert.match(end, /height:148px/);
      assert.match(end, /min-height:148px/);
      assert.match(end, /max-height:148px/);
      assert.ok(end.includes("Sponsored"));
      assert.ok(end.includes(cta.text.en.endCard));
      assert.ok(!/\bfree\b|advertisement|click here|—/i.test(end));
      const sideGuide = hrefs(side).find((h) => new URL(h).pathname === cta.path)!;
      const sideKundli = hrefs(side).find((h) => new URL(h).pathname === "/kundli/")!;
      assert.deepEqual(params(sideGuide), utm("sidebar", id, slug));
      assert.equal(params(sideKundli).utm_medium, "sidebar");
      assert.equal(params(sideKundli).utm_campaign, "partner_evergreen");
      assert.ok(side.includes(cta.text.hi.sidebarBody));
      assert.ok(side.includes("प्रायोजित"));
      const widgetGuide = hrefs(widget).find((h) => h.includes(cta.path))!;
      assert.deepEqual(params(widgetGuide), utm("widget", id, slug));
      assert.match(widget, /height:440px/);
      assert.match(widget, /height:64px/);
      for (const markup of [end, side, widget]) {
        for (const anchor of Array.from(markup.matchAll(/<a [^>]*>/g))) {
          assert.match(anchor[0], /rel="sponsored noopener"/);
          assert.match(anchor[0], /target="_blank"/);
        }
      }
    }
  });

  it("expires at the next IST midnight and starts Vivah Panchami and Mokshada on fromIst", () => {
    for (const id of [
      "jagaddhatri_2026",
      "karthigai_deepam_2026",
      "somvar_vrat_nov_2026",
      "guruvar_vrat_nov_2026",
      "vivah_panchami_2026",
      "mokshada_ekadashi_2026",
    ]) {
      const cta = UPCOMING_VRAT_CTAS.find((c) => c.id === id)!;
      const late = new Date(`${cta.untilIst}T18:00:00Z`);
      const end = new Date(`${cta.untilIst}T18:30:00Z`);
      assert.equal(secondsUntilFestivalCtaExpiry(cta, late), 1800);
      assert.equal(secondsUntilFestivalCtaExpiry(cta, end), 1);
      assert.equal(partnerPageRevalidateSeconds([cta], late), 1800);
    }
    const vivahLate = new Date("2026-11-30T18:00:00Z");
    const mokshadaLate = new Date("2026-12-09T18:00:00Z");
    assert.equal(upcomingVratForStory(RAM_SITA, vivahLate)?.id, "kharmas_2026");
    assert.deepEqual(pendingVratStartsForStory(RAM_SITA, vivahLate), [{ untilIst: "2026-11-30" }]);
    assert.equal(
      partnerPageRevalidateSeconds(
        [upcomingVratForStory(RAM_SITA, vivahLate), ...pendingVratStartsForStory(RAM_SITA, vivahLate)],
        vivahLate
      ),
      1800
    );
    assert.deepEqual(pendingVratStartsForStory(RAM_SITA, DEC1), []);
    assert.equal(upcomingVratForStory(GITA, mokshadaLate)?.id, "mgpurnima_2026");
    assert.deepEqual(pendingVratStartsForStory(GITA, mokshadaLate), [{ untilIst: "2026-12-09" }]);
    assert.equal(
      partnerPageRevalidateSeconds(
        [upcomingVratForStory(GITA, mokshadaLate), ...pendingVratStartsForStory(GITA, mokshadaLate)],
        mokshadaLate
      ),
      1800
    );
    assert.deepEqual(pendingVratStartsForStory(GITA, DEC10), []);
    assert.deepEqual(pendingVratStartsForStory({ title: "Jagaddhatri stampede kills two" }, NOV17), []);
    const src = readFileSync(new URL("../pages/articles/[slug].tsx", import.meta.url), "utf8");
    assert.ok(src.includes("...pendingVratStartsForStory(article, partnerNow)"));
    assert.ok(src.includes("upcomingVrat,"));
  });
});

describe("story-matched Kaal Bhairav, Guru Nanak, Akshaya Navami and Griha Pravesh", () => {
  const NOV18 = new Date("2026-11-18T06:30:00Z");
  const NOV18_LAST = new Date("2026-11-18T18:29:59.999Z");
  const NOV19 = new Date("2026-11-18T18:30:00Z");
  const NOV24_LAST = new Date("2026-11-24T18:29:59.999Z");
  const NOV25 = new Date("2026-11-24T18:30:00Z");
  const DEC1_LAST = new Date("2026-12-01T18:29:59.999Z");
  const DEC2 = new Date("2026-12-02T06:30:00Z");

  const KAAL = {
    slug: "kaal-bhairav-temple-varanasi",
    title: "Kaal Bhairav temple Varanasi",
    category: "Varanasi",
  };
  const GURU = {
    slug: "amritsar-gurpurab-2026",
    title: "Guru Nanak Gurpurab 2026",
    category: "Lifestyle",
  };
  const EXACT_GURU = {
    slug: "guru-nanak-jayanti-24-november-2026-date-holiday-guide",
    title: "Guru Nanak Jayanti on 24 November 2026: date, observances and holiday checks",
    category: "Lifestyle",
  };
  const GOPA = { slug: "gopashtami-2026", title: "Gopashtami 2026", category: "Lifestyle" };
  const GRIHA = { slug: "griha-pravesh-2027", title: "Griha Pravesh muhurat 2027", category: "Lifestyle" };
  const KHARMAS = { slug: "kharmas-wedding-2026", title: "Kharmas wedding muhurat dates", category: "Lifestyle" };
  const SINGH = { slug: "bhairav-singh-profile", title: "Bhairav Singh", category: "Gurugram" };

  const utm = (campaign: string, slug: string) => ({
    utm_source: "dalimss_news",
    utm_medium: "ad",
    utm_campaign: campaign,
    utm_content: slug,
  });

  it("gives a Kaal Bhairav story that guide through 1 Dec IST, and not on 2 Dec", () => {
    assert.equal(isPartnerEligibleStory(KAAL), true);
    assert.equal(upcomingVratForStory(KAAL, NOV18)?.id, "kaal_bhairav_2026");
    assert.equal(upcomingVratForStory(KAAL, NOV18)?.path, "/kaal-bhairav-jayanti-2026/");
    assert.equal(upcomingVratForStory(KAAL, DEC1_LAST)?.id, "kaal_bhairav_2026");
    assert.notEqual(upcomingVratForStory(KAAL, DEC2)?.id, "kaal_bhairav_2026");
    assert.equal(upcomingVratForStory(KAAL, DEC2)?.id, "utpanna_ekadashi_2026");
    for (const title of [
      "Kal Bhairav jayanti",
      "Kala Bhairav",
      "Kalbhairav",
      "Kaalbhairav",
      "Bhairav Ashtami 2026",
      "Bhairav Jayanti",
      "Bhairavashtami",
      "Bheru Ashtami",
      "काल भैरव",
      "कालभैरव",
      "भैरव अष्टमी",
      "भैरव जयंती",
    ]) {
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV18)?.id, "kaal_bhairav_2026", title);
    }
    assert.equal(
      upcomingVratForStory({ slug: "kala-bhairav-darshan", title: "Temple notes", tags: "Kala Bhairav" }, NOV18)?.id,
      "kaal_bhairav_2026"
    );
  });

  it("keeps a theft story in the Kal Bhairav area off every partner unit", () => {
    const theft = {
      slug: "attempted-theft-foiled-in-kal-bhairav-area-of-vara-v3vopw",
      title: "Attempted Theft Foiled in Kal Bhairav Area of Varanasi, One Accused Caught",
      category: "Varanasi",
    };
    const nov20 = new Date("2026-11-20T06:30:00Z");
    assert.equal(isSensitiveStory(theft), true);
    assert.equal(isHardNewsStory(theft), true);
    assert.equal(isPartnerEligibleStory(theft), false);
    assert.equal(upcomingVratForStory(theft, NOV18), null);
    assert.equal(upcomingVratForStory(theft, DEC1_LAST), null);
    assert.equal(canShowSponsoredEndUnit(theft, { now: nov20 }), false);
    assert.equal(sponsoredEndModeForStory(theft, nov20), null);
    assert.equal(showDevDeepawaliVaranasiPartner(theft, nov20), false);
  });

  it("still gives a Kaal Bhairav temple prayer story the guide", () => {
    const prayers = { title: "Anant Ambani offers prayers at Kaal Bhairav temple", category: "Varanasi" };
    assert.equal(isKaalBhairavStory(prayers), true);
    assert.equal(isPartnerEligibleStory(prayers), true);
    assert.equal(upcomingVratForStory(prayers, NOV18)?.id, "kaal_bhairav_2026");
  });

  it("does not treat Kaal Bhairava in a drone name as Kaal Bhairav", () => {
    const drone = { title: "FWDA Kaal Bhairava Lite drone", slug: "fwda-kaal-bhairava-lite-drone", category: "Technology" };
    assert.equal(isKaalBhairavStory(drone), false);
    assert.equal(isPartnerEligibleStory(drone), false);
    assert.equal(upcomingVratForStory(drone, NOV18), null);
  });

  it("does not treat a bare Bhairav name as Kaal Bhairav", () => {
    assert.equal(isPartnerEligibleStory(SINGH), false);
    assert.equal(upcomingVratForStory(SINGH, NOV18), null);
    assert.equal(upcomingVratForStory(SINGH, DEC1_LAST), null);
    const temple = { slug: "bhairav-temple-varanasi", title: "Bhairav temple Varanasi", category: "Varanasi" };
    assert.equal(isKaalBhairavStory(temple), false);
    assert.equal(isPartnerEligibleStory(temple), true);
    assert.notEqual(upcomingVratForStory(temple, NOV18)?.id, "kaal_bhairav_2026");
    assert.equal(upcomingVratForStory(temple, new Date("2027-06-15T06:30:00Z"))?.id, "aaj_ka_panchang");
  });

  it("gives a Guru Nanak gurpurab story guru_nanak_2026 through 24 Nov IST, not on 25 Nov", () => {
    assert.equal(isPartnerEligibleStory(GURU), true);
    assert.equal(upcomingVratForStory(GURU, NOV18)?.id, "guru_nanak_jayanti_2026");
    assert.equal(upcomingVratForStory(GURU, NOV18)?.campaign, "guru_nanak_2026");
    assert.equal(upcomingVratForStory(GURU, NOV24_LAST)?.path, "/guru-nanak-jayanti-2026/");
    assert.equal(upcomingVratForStory(GURU, NOV24_LAST)?.campaign, "guru_nanak_2026");
    assert.notEqual(upcomingVratForStory(GURU, NOV25)?.id, "guru_nanak_jayanti_2026");
    assert.notEqual(upcomingVratForStory(GURU, NOV25)?.campaign, "guru_nanak_2026");
    assert.equal(upcomingVratForStory(GURU, NOV25)?.id, "sankashti_2026");
    for (const title of [
      "Gurupurab 2026",
      "Prakash Purab",
      "Prakash Parv",
      "Prakash Utsav",
      "गुरु नानक",
      "गुरुपर्व",
      "गुरपुरब",
      "प्रकाश पर्व",
    ]) {
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV24_LAST)?.campaign, "guru_nanak_2026", title);
      assert.notEqual(upcomingVratForStory({ title, category: "Lifestyle" }, NOV25)?.campaign, "guru_nanak_2026", title);
    }
    assert.equal(festivalPartnerCtaFor(EXACT_GURU, NOV24_LAST)?.id, "guru_nanak_2026");
    assert.equal(upcomingVratForStory(EXACT_GURU, NOV24_LAST), null);
  });

  it("gives a Gopashtami story akshaya_navami_2026 on 18 Nov IST and not on 19 Nov", () => {
    assert.equal(isPartnerEligibleStory(GOPA), true);
    assert.equal(upcomingVratForStory(GOPA, NOV18)?.id, "akshaya_navami_2026");
    assert.equal(upcomingVratForStory(GOPA, NOV18)?.campaign, "akshaya_navami_2026");
    assert.equal(upcomingVratForStory(GOPA, NOV18_LAST)?.path, "/akshaya-navami-2026/");
    assert.notEqual(upcomingVratForStory(GOPA, NOV19)?.id, "akshaya_navami_2026");
    assert.equal(upcomingVratForStory(GOPA, NOV19)?.id, "tulsi_vivah_2026");
    for (const title of [
      "Akshaya Navami 2026",
      "Akshay Navami",
      "Amla Navami",
      "Aonla Navami",
      "Gopasthami",
      "अक्षय नवमी",
      "आंवला नवमी",
      "आँवला नवमी",
      "गोपाष्टमी",
    ]) {
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV18)?.id, "akshaya_navami_2026", title);
      assert.notEqual(upcomingVratForStory({ title, category: "Lifestyle" }, NOV19)?.id, "akshaya_navami_2026", title);
    }
  });

  it("gives a griha pravesh story griha_pravesh_2027 and leaves a Kharmas wedding on Kharmas", () => {
    assert.equal(isPartnerEligibleStory(GRIHA), true);
    assert.equal(upcomingVratForStory(GRIHA, NOV18)?.id, "griha_pravesh_2027");
    assert.equal(upcomingVratForStory(GRIHA, NOV18)?.path, "/griha-pravesh-muhurat-2027/");
    assert.equal(upcomingVratForStory(GRIHA, NOV18)?.campaign, "griha_pravesh_2027");
    assert.equal(upcomingVratForStory(GRIHA, new Date("2027-12-31T18:29:59.999Z"))?.id, "griha_pravesh_2027");
    assert.equal(upcomingVratForStory(GRIHA, new Date("2027-12-31T18:30:00Z")), null);
    for (const title of ["Grih Pravesh", "Gruh Pravesh", "Housewarming muhurat 2027", "गृह प्रवेश", "गृहप्रवेश"]) {
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV18)?.id, "griha_pravesh_2027", title);
    }
    assert.equal(isPartnerEligibleStory({ title: "Housewarming party", category: "Lifestyle" }), false);
    assert.equal(upcomingVratForStory(KHARMAS, NOV18)?.id, "kharmas_2026");
    assert.equal(upcomingVratForStory(KHARMAS, NOV18)?.path, "/kharmas-2026/");
    assert.equal(upcomingVratForStory(KHARMAS, NOV18)?.campaign, "kharmas_2026");
    assert.equal(
      upcomingVratForStory({ title: "Kharmas wedding and griha pravesh muhurat", category: "Lifestyle" }, NOV18)?.id,
      "kharmas_2026"
    );
  });

  it("gives a crime or death story none of these guides", () => {
    const stories = [
      { slug: "kaal-bhairav-murder", title: "Kaal Bhairav temple murder", category: "Crime" },
      { slug: "gurpurab-deaths", title: "Deaths at the Guru Nanak Gurpurab", category: "Lifestyle" },
      { slug: "gopashtami-crash", title: "Gopashtami accident kills two", category: "Lifestyle" },
      { slug: "griha-fire", title: "Griha pravesh fire kills a family", category: "Lifestyle" },
    ];
    for (const story of stories) {
      assert.equal(isSensitiveStory(story), true, story.slug);
      assert.equal(isPartnerEligibleStory(story), false, story.slug);
      assert.equal(upcomingVratForStory(story, NOV18), null, story.slug);
      assert.equal(upcomingVratForStory(story, NOV24_LAST), null, story.slug);
      assert.equal(upcomingVratForStory(story, DEC1_LAST), null, story.slug);
      assert.equal(canShowSponsoredEndUnit(story, { now: NOV18 }), false, story.slug);
    }
  });

  it("puts full UTMs on the story-matched guides and keeps the copy neutral", () => {
    const cases = [
      ["kaal_bhairav_2026", "/kaal-bhairav-jayanti-2026/", "kaal_bhairav_2026", KAAL.slug],
      ["guru_nanak_jayanti_2026", "/guru-nanak-jayanti-2026/", "guru_nanak_2026", GURU.slug],
      ["akshaya_navami_2026", "/akshaya-navami-2026/", "akshaya_navami_2026", GOPA.slug],
      ["griha_pravesh_2027", "/griha-pravesh-muhurat-2027/", "griha_pravesh_2027", GRIHA.slug],
    ] as const;
    for (const [id, path, campaign, slug] of cases) {
      const cta = UPCOMING_VRAT_CTAS.find((c) => c.id === id)!;
      assert.equal(cta.path, path);
      assert.equal(cta.campaign, campaign);
      const end = html(React.createElement(PartnerEndCard, { lang: "en", slug, upcomingVratId: id }));
      const hi = html(React.createElement(PartnerEndCard, { lang: "hi", slug, upcomingVratId: id }));
      assert.equal(hrefs(end).length, 1);
      assert.equal(new URL(hrefs(end)[0]).pathname, path);
      assert.deepEqual(params(hrefs(end)[0]), utm(campaign, slug));
      assert.ok(end.includes(cta.text.en.endCard));
      assert.ok(hi.includes(cta.text.hi.endCard));
      for (const anchor of Array.from(end.matchAll(/<a [^>]*>/g))) {
        assert.match(anchor[0], /rel="sponsored noopener"/);
      }
      for (const lang of ["en", "hi"] as const) {
        const blob = Object.values(cta.text[lang]).join("\n");
        assert.equal(blob.includes("—"), false, id);
        assert.equal(blob.includes(" - "), false, id);
        assert.equal(/\bfree\b|मुफ्त|मुफ़्त|click here/i.test(blob), false, id);
      }
    }
    const kaal = UPCOMING_VRAT_CTAS.find((c) => c.id === "kaal_bhairav_2026")!;
    assert.equal(kaal.alsoGeneral, true);
    assert.equal(kaal.text.en.endCard, "Kaal Bhairav Ashtami 2026 guide");
    assert.equal(kaal.text.en.sidebarLink, "Kaal Bhairav Ashtami 2026 guide");
    assert.equal(kaal.text.en.sidebarTitle, "Kaal Bhairav Ashtami 2026");
    assert.equal(kaal.text.en.sidebarBody, "See the Kaal Bhairav Ashtami 2026 guide on our partner site.");
    assert.equal(kaal.text.hi.endCard, "काल भैरव अष्टमी 2026 गाइड");
    assert.equal(kaal.text.hi.sidebarTitle, "काल भैरव अष्टमी 2026");
    const guru = UPCOMING_VRAT_CTAS.find((c) => c.id === "guru_nanak_jayanti_2026")!;
    assert.equal(guru.text.en.sidebarTitle, "Guru Nanak Jayanti 2026");
    assert.equal(guru.text.en.sidebarBody, "See the Guru Nanak Jayanti 2026 guide on our partner site.");
    const ak = UPCOMING_VRAT_CTAS.find((c) => c.id === "akshaya_navami_2026")!;
    assert.equal(ak.text.en.endCard, "Akshaya Navami 2026 guide");
    assert.equal(ak.text.en.sidebarTitle, "Akshaya Navami and Gopashtami");
    assert.equal(ak.text.en.sidebarBody, "See Gopashtami and Akshaya Navami timings on our partner site.");
    const griha = UPCOMING_VRAT_CTAS.find((c) => c.id === "griha_pravesh_2027")!;
    assert.equal(griha.text.en.endCard, "Griha Pravesh Muhurat 2027 guide");
    assert.equal(griha.text.en.sidebarTitle, "Griha Pravesh Muhurat 2027");
    assert.equal(griha.text.en.sidebarBody, "See Griha Pravesh muhurat dates for 2027 on our partner site.");
    assert.equal(griha.text.hi.sidebarLink, "गृह प्रवेश मुहूर्त 2027 गाइड");
  });
});

describe("story fallback Bhishma Panchak, Margashirsha month and December vrat guides", () => {
  const NOV19_LAST = new Date("2026-11-19T18:29:59.999Z");
  const NOV20 = new Date("2026-11-19T18:30:00Z");
  const NOV20_NOON = new Date("2026-11-20T06:30:00Z");
  const NOV21_LAST = new Date("2026-11-21T18:29:59.999Z");
  const NOV22 = new Date("2026-11-22T06:30:00Z");
  const NOV23_LAST = new Date("2026-11-23T18:29:59.999Z");
  const NOV24 = new Date("2026-11-24T06:30:00Z");
  const NOV24_LAST = new Date("2026-11-24T18:29:59.999Z");
  const NOV25 = new Date("2026-11-24T18:30:00Z");
  const NOV27_LAST = new Date("2026-11-27T18:29:59.999Z");
  const DEC2 = new Date("2026-12-02T06:30:00Z");
  const DEC4_LAST = new Date("2026-12-04T18:29:59.999Z");
  const DEC5 = new Date("2026-12-05T06:30:00Z");
  const DEC10 = new Date("2026-12-10T06:30:00Z");
  const DEC24_LAST = new Date("2026-12-24T18:29:59.999Z");
  const DEC25 = new Date("2026-12-24T18:30:00Z");

  const BHISHMA = { slug: "bhishma-panchak-2026-dates", title: "Bhishma Panchak 2026 dates", category: "Lifestyle" };
  const TULSI = { slug: "tulsi-vivah-2026-muhurat", title: "Tulsi Vivah 2026 muhurat", category: "Lifestyle" };
  const DEV = {
    slug: "dev-deepawali-2026-kashi-ghat-guide",
    title: "Dev Deepawali 2026 ghat guide for Varanasi",
    category: "Lifestyle",
    tags: "Dev Deepawali, Varanasi",
  };
  const MONTH = { slug: "margashirsha-month-2026", title: "Margashirsha month 2026", category: "Lifestyle" };
  const SANKASHTI = { slug: "sankashti-chaturthi-2026", title: "Sankashti Chaturthi vrat 2026", category: "Festivals" };
  const UTPANNA = { slug: "utpanna-ekadashi-2026", title: "Utpanna Ekadashi 2026", category: "Lifestyle" };
  const PURNIMA = { slug: "margashirsha-purnima-2026", title: "Margashirsha Purnima 2026", category: "Lifestyle" };

  const utm = (campaign: string, slug: string) => ({
    utm_source: "dalimss_news",
    utm_medium: "ad",
    utm_campaign: campaign,
    utm_content: slug,
  });

  it("gives a Bhishma Panchak story that guide on 20 and 24 Nov IST, not 19 or 25 Nov", () => {
    const bhishma = UPCOMING_VRAT_CTAS.find((c) => c.id === "bhishma_panchak_2026")!;
    assert.equal(bhishma.path, "/bhishma-panchak-2026/");
    assert.equal(bhishma.campaign, "bhishma_panchak_2026");
    assert.equal(bhishma.fromIst, "2026-11-20");
    assert.equal(bhishma.untilIst, "2026-11-24");
    assert.equal(bhishma.fallback, true);
    assert.notEqual(bhishma.alsoGeneral, true);
    assert.equal(isPartnerEligibleStory(BHISHMA), true);
    assert.equal(upcomingVratForStory(BHISHMA, NOV19_LAST)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(BHISHMA, NOV20)?.id, "bhishma_panchak_2026");
    assert.equal(upcomingVratForStory(BHISHMA, NOV20)?.path, "/bhishma-panchak-2026/");
    assert.equal(upcomingVratForStory(BHISHMA, NOV24_LAST)?.id, "bhishma_panchak_2026");
    assert.equal(upcomingVratForStory(BHISHMA, NOV24_LAST)?.campaign, "bhishma_panchak_2026");
    assert.notEqual(upcomingVratForStory(BHISHMA, NOV25)?.id, "bhishma_panchak_2026");
    assert.equal(upcomingVratForStory(BHISHMA, NOV25)?.id, "sankashti_2026");
    for (const title of [
      "Bhishma Panchaka 2026",
      "Kartik snan vidhi",
      "Kartik month bathing",
      "भीष्म पंचक",
      "कार्तिक स्नान",
    ]) {
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV20)?.id, "bhishma_panchak_2026", title);
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV24_LAST)?.id, "bhishma_panchak_2026", title);
      assert.notEqual(upcomingVratForStory({ title, category: "Lifestyle" }, NOV19_LAST)?.id, "bhishma_panchak_2026", title);
      assert.notEqual(upcomingVratForStory({ title, category: "Lifestyle" }, NOV25)?.id, "bhishma_panchak_2026", title);
      assert.notEqual(upcomingVratForStory({ title, category: "Lifestyle" }, NOV20)?.id, "dev_uthani_ekadashi_2026", title);
    }
    assert.equal(nextUpcomingVrat(NOV20_NOON)?.id, "tulsi_vivah_2026");
    assert.equal(nextUpcomingVrat(NOV24)?.id, "dev_deepawali_2026");
  });

  it("gives a Dev Uthani story that guide through 21 Nov IST, then Bhishma from 22 Nov", () => {
    const NOV21_END = new Date("2026-11-21T18:29:59.999Z");
    const NOV22_0000 = new Date("2026-11-21T18:30:00Z");
    const DEV_UTHANI = {
      slug: "dev-uthani-ekadashi-2026",
      title: "Dev Uthani Ekadashi 2026",
      category: "Lifestyle",
    };
    const guide = UPCOMING_VRAT_CTAS.find((c) => c.id === "dev_uthani_ekadashi_2026")!;
    assert.equal(guide.path, "/dev-uthani-ekadashi-2026/");
    assert.equal(guide.campaign, "dev_uthani_ekadashi_2026");
    assert.equal(guide.untilIst, "2026-11-21");
    assert.equal(guide.fromIst, undefined);
    assert.equal(guide.fallback, true);
    assert.notEqual(guide.alsoGeneral, true);
    assert.equal(isPartnerEligibleStory(DEV_UTHANI), true);
    assert.equal(upcomingVratForStory(DEV_UTHANI, NOV20_NOON)?.id, "dev_uthani_ekadashi_2026");
    assert.equal(upcomingVratForStory(DEV_UTHANI, NOV20_NOON)?.path, "/dev-uthani-ekadashi-2026/");
    assert.equal(upcomingVratForStory(DEV_UTHANI, NOV20_NOON)?.campaign, "dev_uthani_ekadashi_2026");
    assert.equal(upcomingVratForStory(DEV_UTHANI, NOV21_END)?.id, "dev_uthani_ekadashi_2026");
    assert.equal(upcomingVratForStory(DEV_UTHANI, NOV22_0000)?.id, "bhishma_panchak_2026");
    assert.equal(upcomingVratForStory(DEV_UTHANI, NOV22_0000)?.path, "/bhishma-panchak-2026/");
    assert.equal(upcomingVratForStory(DEV_UTHANI, NOV22_0000)?.campaign, "bhishma_panchak_2026");
    assert.equal(upcomingVratForStory(DEV_UTHANI, NOV24_LAST)?.id, "bhishma_panchak_2026");
    assert.notEqual(upcomingVratForStory(DEV_UTHANI, NOV25)?.id, "bhishma_panchak_2026");
    for (const title of [
      "Dev Uthani",
      "Dev Uthani Ekadashi",
      "Devutthana 2026",
      "Devuthani",
      "Prabodhini Ekadashi 2026",
      "देवउठनी एकादशी",
      "देव उठनी",
      "देवोत्थान",
      "देव उत्थान",
      "प्रबोधिनी एकादशी",
    ]) {
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV20_NOON)?.id, "dev_uthani_ekadashi_2026", title);
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV21_END)?.id, "dev_uthani_ekadashi_2026", title);
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV22_0000)?.id, "bhishma_panchak_2026", title);
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV24_LAST)?.id, "bhishma_panchak_2026", title);
      assert.notEqual(upcomingVratForStory({ title, category: "Lifestyle" }, NOV25)?.id, "dev_uthani_ekadashi_2026", title);
    }
    assert.equal(upcomingVratForStory(BHISHMA, NOV20_NOON)?.id, "bhishma_panchak_2026");
    assert.equal(upcomingVratForStory(BHISHMA, NOV20_NOON)?.path, "/bhishma-panchak-2026/");
    assert.equal(
      upcomingVratForStory({ title: "Kartik snan vidhi", category: "Lifestyle" }, NOV20_NOON)?.id,
      "bhishma_panchak_2026"
    );
    assert.equal(upcomingVratForStory(TULSI, NOV20_NOON)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(TULSI, NOV20_NOON)?.path, "/tulsi-vivah-2026/");
    assert.equal(
      upcomingVratForStory({ title: "Tulsi Vivah and Dev Uthani Ekadashi", category: "Lifestyle" }, NOV20_NOON)?.id,
      "tulsi_vivah_2026"
    );
    assert.equal(
      upcomingVratForStory({ title: "Dev Deepawali and Dev Uthani", category: "Lifestyle" }, NOV20_NOON)?.id,
      "tulsi_vivah_2026"
    );
    assert.equal(
      upcomingVratForStory({ title: "Guru Nanak Gurpurab and Dev Uthani", category: "Lifestyle" }, NOV20_NOON)?.id,
      "guru_nanak_jayanti_2026"
    );
    const theft = {
      slug: "dev-uthani-theft",
      title: "Theft at the Dev Uthani gathering, one accused held",
      category: "Lifestyle",
    };
    assert.equal(isSensitiveStory(theft), true);
    assert.equal(isPartnerEligibleStory(theft), false);
    assert.equal(upcomingVratForStory(theft, NOV20_NOON), null);
    assert.equal(canShowSponsoredEndUnit(theft, { now: NOV20_NOON }), false);
    assert.equal(sponsoredEndModeForStory(theft, NOV20_NOON), null);
    const end = hrefs(html(React.createElement(PartnerEndCard, { lang: "en", slug: DEV_UTHANI.slug, upcomingVratId: guide.id })));
    const side = hrefs(html(React.createElement(PartnerSidebar, { lang: "en", slug: DEV_UTHANI.slug, upcomingVratId: guide.id })));
    const widget = hrefs(
      html(React.createElement(PartnerRashifal, { sign: "mesh", lang: "en", slug: DEV_UTHANI.slug, upcomingVratId: guide.id }))
    );
    const guideHref = (links: string[]) => links.find((href) => href.includes("/dev-uthani-ekadashi-2026/"))!;
    assert.equal(params(guideHref(end)).utm_medium, "ad");
    assert.equal(params(guideHref(side)).utm_medium, "sidebar");
    assert.equal(params(guideHref(widget)).utm_medium, "widget");
    for (const href of [guideHref(end), guideHref(side), guideHref(widget)]) {
      const got = params(href);
      assert.equal(got.utm_source, "dalimss_news");
      assert.equal(got.utm_campaign, "dev_uthani_ekadashi_2026");
      assert.equal(got.utm_content, DEV_UTHANI.slug);
      assert.equal(got.utm_term, undefined);
      assert.equal(new URL(href).pathname, "/dev-uthani-ekadashi-2026/");
    }
    assert.equal(nextUpcomingVrat(NOV20_NOON)?.id, "tulsi_vivah_2026");
  });

  it("keeps Tulsi Vivah and Dev Deepawali on their own guides inside 20 to 24 Nov", () => {
    assert.equal(upcomingVratForStory(TULSI, NOV20)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(TULSI, NOV20_NOON)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(TULSI, NOV21_LAST)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory({ title: "तुलसी विवाह 2026", category: "Lifestyle" }, NOV20)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(DEV, NOV20)?.id, "tulsi_vivah_2026");
    assert.equal(upcomingVratForStory(DEV, NOV22)?.id, "dev_deepawali_2026");
    assert.equal(upcomingVratForStory(DEV, NOV22)?.path, "/dev-deepawali-2026/");
    assert.equal(upcomingVratForStory(DEV, NOV22)?.campaign, "dev_deepawali_2026");
    assert.equal(upcomingVratForStory(DEV, NOV23_LAST)?.id, "vaikuntha_2026");
    assert.equal(upcomingVratForStory(DEV, NOV24)?.id, "dev_deepawali_2026");
    assert.equal(upcomingVratForStory(DEV, NOV24_LAST)?.id, "dev_deepawali_2026");
    assert.notEqual(upcomingVratForStory(TULSI, NOV20)?.id, "bhishma_panchak_2026");
    assert.notEqual(upcomingVratForStory(DEV, NOV24_LAST)?.id, "bhishma_panchak_2026");
    const both = { title: "Tulsi Vivah and Bhishma Panchak 2026", category: "Lifestyle" };
    assert.equal(upcomingVratForStory(both, NOV20)?.id, "tulsi_vivah_2026");
    const devBoth = { title: "Dev Deepawali and Dev Uthani", category: "Lifestyle" };
    assert.equal(upcomingVratForStory(devBoth, NOV22)?.id, "dev_deepawali_2026");
    assert.equal(upcomingVratForStory(devBoth, NOV24_LAST)?.id, "dev_deepawali_2026");
  });

  it("keeps named festival guides ahead of the Bhishma fallback", () => {
    assert.equal(
      upcomingVratForStory({ title: "Karthigai Deepam and Bhishma Panchak", category: "Lifestyle" }, NOV24)?.id,
      "karthigai_deepam_2026"
    );
    assert.equal(
      upcomingVratForStory({ title: "Guru Nanak Gurpurab and Dev Uthani", category: "Lifestyle" }, NOV24_LAST)?.id,
      "guru_nanak_jayanti_2026"
    );
    assert.equal(
      upcomingVratForStory({ title: "Kaal Bhairav Jayanti and Bhishma Panchak", category: "Lifestyle" }, NOV20)?.id,
      "kaal_bhairav_2026"
    );
    assert.equal(
      upcomingVratForStory({ title: "Pradosh Vrat and Kartik snan", category: "Lifestyle" }, NOV22)?.id,
      "dev_deepawali_2026"
    );
    assert.equal(upcomingVratForStory(KUNDLI, NOV22)?.id, "pradosh_2026");
    assert.equal(upcomingVratForStory({ title: "Kartik Purnima 2026 snan muhurat", category: "Lifestyle" }, NOV24)?.id, "dev_deepawali_2026");
  });

  it("gives a Margashirsha month story that guide from 25 Nov through 24 Dec IST, not on 25 Dec", () => {
    const month = UPCOMING_VRAT_CTAS.find((c) => c.id === "margashirsha_month_2026")!;
    assert.equal(month.path, "/margashirsha-month-2026/");
    assert.equal(month.campaign, "margashirsha_month_2026");
    assert.equal(month.fromIst, "2026-11-25");
    assert.equal(month.untilIst, "2026-12-24");
    assert.equal(month.fallback, true);
    assert.notEqual(month.alsoGeneral, true);
    assert.equal(isPartnerEligibleStory(MONTH), true);
    assert.notEqual(upcomingVratForStory(MONTH, NOV24_LAST)?.id, "margashirsha_month_2026");
    assert.equal(upcomingVratForStory(MONTH, NOV25)?.id, "margashirsha_month_2026");
    assert.equal(upcomingVratForStory(MONTH, NOV25)?.path, "/margashirsha-month-2026/");
    assert.equal(upcomingVratForStory(MONTH, DEC24_LAST)?.id, "margashirsha_month_2026");
    assert.equal(upcomingVratForStory(MONTH, DEC24_LAST)?.campaign, "margashirsha_month_2026");
    assert.notEqual(upcomingVratForStory(MONTH, DEC25)?.id, "margashirsha_month_2026");
    assert.equal(upcomingVratForStory(MONTH, DEC25), null);
    for (const title of ["Margshirsh month", "Aghan month", "Agahan month 2026", "मार्गशीर्ष माह", "अगहन मास"]) {
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, NOV25)?.id, "margashirsha_month_2026", title);
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, DEC24_LAST)?.id, "margashirsha_month_2026", title);
      assert.notEqual(upcomingVratForStory({ title, category: "Lifestyle" }, DEC25)?.id, "margashirsha_month_2026", title);
    }
    assert.equal(nextUpcomingVrat(NOV25)?.id, "sankashti_2026");
    assert.equal(nextUpcomingVrat(DEC5)?.id, "mgpurnima_2026");
    assert.equal(nextUpcomingVrat(DEC24_LAST)?.id, "mgpurnima_2026");
  });

  it("gives a December 2026 vrat calendar that guide from 25 Nov through 31 Dec IST", () => {
    const DEC15 = new Date("2026-12-15T06:30:00Z");
    const DEC31_LAST = new Date("2026-12-31T18:29:59.999Z");
    const JAN1 = new Date("2026-12-31T18:30:00Z");
    const CAL = {
      slug: "december-2026-vrat-tyohar-calendar",
      title: "December 2026 vrat and tyohar calendar",
      category: "Lifestyle",
    };
    const guide = UPCOMING_VRAT_CTAS.find((c) => c.id === "december_vrat_2026")!;
    assert.equal(guide.path, "/december-2026-vrat-tyohar/");
    assert.equal(guide.campaign, "december_vrat_2026");
    assert.equal(guide.fromIst, "2026-11-25");
    assert.equal(guide.untilIst, "2026-12-31");
    assert.equal(guide.fallback, true);
    assert.notEqual(guide.alsoGeneral, true);
    assert.equal(isPartnerEligibleStory(CAL), true);
    assert.equal(upcomingVratForStory(CAL, NOV24_LAST)?.id, "dev_deepawali_2026");
    assert.notEqual(upcomingVratForStory(CAL, NOV24_LAST)?.id, "december_vrat_2026");
    assert.equal(upcomingVratForStory(CAL, NOV25)?.id, "december_vrat_2026");
    assert.equal(upcomingVratForStory(CAL, NOV25)?.path, "/december-2026-vrat-tyohar/");
    assert.equal(upcomingVratForStory(CAL, DEC15)?.id, "december_vrat_2026");
    assert.equal(upcomingVratForStory(CAL, DEC15)?.campaign, "december_vrat_2026");
    assert.equal(upcomingVratForStory(CAL, DEC31_LAST)?.id, "december_vrat_2026");
    assert.equal(upcomingVratForStory(CAL, JAN1), null);
    for (const title of [
      "December 2026 vrat list",
      "December tyohar calendar",
      "December 2026 festival list",
      "December 2026 festival calendar",
      "दिसंबर 2026 व्रत सूची",
      "दिसंबर त्योहार कैलेंडर",
    ]) {
      assert.equal(isPartnerEligibleStory({ title, category: "Lifestyle" }), true, title);
      assert.equal(upcomingVratForStory({ title, category: "Lifestyle" }, DEC15)?.id, "december_vrat_2026", title);
      assert.notEqual(upcomingVratForStory({ title, category: "Lifestyle" }, NOV24_LAST)?.id, "december_vrat_2026", title);
      assert.notEqual(upcomingVratForStory({ title, category: "Lifestyle" }, JAN1)?.id, "december_vrat_2026", title);
    }
    const genericHindi = {
      slug: "hanuman-chalisa-hindi",
      title: "हनुमान चालीसा और धर्म कथा",
      category: "Religion",
    };
    const varanasi = { slug: "varanasi-december-darshan", title: "December darshan in Varanasi", category: "Varanasi" };
    const lifestyle = { slug: "december-fashion-edit", title: "December fashion edit", category: "Lifestyle" };
    const hindiMonth = { slug: "december-kashi-aarti", title: "दिसंबर में वाराणसी की आरती", category: "Religion" };
    const vratOnly = { slug: "vrat-tyohar-calendar", title: "Vrat and tyohar calendar", category: "Lifestyle" };
    assert.notEqual(upcomingVratForStory(genericHindi, DEC15)?.id, "december_vrat_2026");
    assert.equal(upcomingVratForStory(genericHindi, DEC15)?.id, "mgpurnima_2026");
    assert.notEqual(upcomingVratForStory(varanasi, DEC15)?.id, "december_vrat_2026");
    assert.equal(upcomingVratForStory(lifestyle, DEC15), null);
    assert.notEqual(upcomingVratForStory(hindiMonth, DEC15)?.id, "december_vrat_2026");
    assert.notEqual(upcomingVratForStory(vratOnly, DEC15)?.id, "december_vrat_2026");
    assert.equal(
      upcomingVratForStory({ title: "December 2026 vrat calendar and Sankashti", category: "Lifestyle" }, NOV25)?.id,
      "sankashti_2026"
    );
    assert.equal(
      upcomingVratForStory({ title: "December 2026 ekadashi vrat list", category: "Lifestyle" }, DEC15)?.id,
      "saphala_ekadashi_2027"
    );
    assert.notEqual(nextUpcomingVrat(DEC15)?.id, "december_vrat_2026");
    const theft = {
      slug: "december-vrat-theft",
      title: "Theft at the December vrat gathering",
      category: "Lifestyle",
    };
    assert.equal(isSensitiveStory(theft), true);
    assert.equal(isHardNewsStory(theft), true);
    assert.equal(isPartnerEligibleStory(theft), false);
    assert.equal(upcomingVratForStory(theft, NOV25), null);
    assert.equal(upcomingVratForStory(theft, DEC15), null);
    assert.equal(upcomingVratForStory(theft, DEC31_LAST), null);
    assert.equal(canShowSponsoredEndUnit(theft, { now: DEC15 }), false);
    const end = hrefs(html(React.createElement(PartnerEndCard, { lang: "en", slug: CAL.slug, upcomingVratId: guide.id })));
    const side = hrefs(html(React.createElement(PartnerSidebar, { lang: "en", slug: CAL.slug, upcomingVratId: guide.id })));
    const widget = hrefs(
      html(React.createElement(PartnerRashifal, { sign: "mesh", lang: "en", slug: CAL.slug, upcomingVratId: guide.id }))
    );
    const guideHref = (links: string[]) => links.find((href) => href.includes("/december-2026-vrat-tyohar/"))!;
    assert.equal(params(guideHref(end)).utm_medium, "ad");
    assert.equal(params(guideHref(side)).utm_medium, "sidebar");
    assert.equal(params(guideHref(widget)).utm_medium, "widget");
    for (const href of [guideHref(end), guideHref(side), guideHref(widget)]) {
      const got = params(href);
      assert.equal(got.utm_source, "dalimss_news");
      assert.equal(got.utm_campaign, "december_vrat_2026");
      assert.equal(got.utm_content, CAL.slug);
      assert.equal(got.utm_term, undefined);
      assert.equal(new URL(href).pathname, "/december-2026-vrat-tyohar/");
    }
    for (const lang of ["en", "hi"] as const) {
      const blob = Object.values(guide.text[lang]).join("\n");
      assert.equal(blob.includes("\u2014"), false);
      assert.equal(blob.includes("\u2013"), false);
    }
  });

  it("keeps Sankashti, Utpanna, Purnima, Saphala and Vivah Panchami on their own guides", () => {
    assert.equal(upcomingVratForStory(SANKASHTI, NOV25)?.id, "sankashti_2026");
    assert.equal(upcomingVratForStory(SANKASHTI, NOV27_LAST)?.id, "sankashti_2026");
    assert.equal(
      upcomingVratForStory({ title: "Sankashti in the Margashirsha month", category: "Lifestyle" }, NOV25)?.id,
      "sankashti_2026"
    );
    assert.equal(upcomingVratForStory(UTPANNA, DEC2)?.id, "utpanna_ekadashi_2026");
    assert.equal(upcomingVratForStory(UTPANNA, DEC4_LAST)?.id, "utpanna_ekadashi_2026");
    assert.equal(
      upcomingVratForStory({ title: "Utpanna Ekadashi in Aghan", category: "Lifestyle" }, DEC2)?.id,
      "utpanna_ekadashi_2026"
    );
    assert.equal(upcomingVratForStory(PURNIMA, DEC10)?.id, "mgpurnima_2026");
    assert.equal(upcomingVratForStory(PURNIMA, DEC24_LAST)?.id, "mgpurnima_2026");
    assert.equal(upcomingVratForStory({ title: "मार्गशीर्ष पूर्णिमा", category: "Lifestyle" }, DEC10)?.id, "mgpurnima_2026");
    assert.equal(
      upcomingVratForStory({ title: "Margashirsha Ekadashi vrat", category: "Lifestyle" }, DEC5)?.id,
      "saphala_ekadashi_2027"
    );
    assert.equal(
      upcomingVratForStory({ title: "Vivah Panchami in Margashirsha", category: "Lifestyle" }, DEC10)?.id,
      "vivah_panchami_2026"
    );
    assert.equal(
      upcomingVratForStory({ title: "Mokshada Ekadashi and Agahan month", category: "Lifestyle" }, DEC10)?.id,
      "mokshada_ekadashi_2026"
    );
  });

  it("gives a theft story that mentions Dev Uthani no Pocket Jyotish unit", () => {
    const theft = {
      slug: "dev-uthani-theft",
      title: "Theft at the Dev Uthani gathering, one accused held",
      category: "Lifestyle",
    };
    const hindi = { slug: "devuthani-chori", title: "देवउठनी पर चोरी, आरोपी फरार", category: "Lifestyle" };
    for (const story of [theft, hindi]) {
      assert.equal(isSensitiveStory(story), true, story.slug);
      assert.equal(isHardNewsStory(story), true, story.slug);
      assert.equal(isPartnerEligibleStory(story), false, story.slug);
      assert.equal(upcomingVratForStory(story, NOV20), null, story.slug);
      assert.equal(upcomingVratForStory(story, NOV24_LAST), null, story.slug);
      assert.equal(upcomingVratForStory(story, NOV25), null, story.slug);
      assert.equal(canShowSponsoredEndUnit(story, { now: NOV20_NOON }), false, story.slug);
      assert.equal(sponsoredEndModeForStory(story, NOV20_NOON), null, story.slug);
      assert.equal(showDevDeepawaliVaranasiPartner(story, NOV20_NOON), false, story.slug);
      assert.equal(festivalPartnerCtaFor(story, NOV20_NOON), null, story.slug);
    }
  });

  it("puts neutral copy and guide UTMs on the fallbacks and leaves the sponsored A/B alone", () => {
    for (const [id, slug] of [
      ["dev_uthani_ekadashi_2026", "dev-uthani-ekadashi-2026"],
      ["bhishma_panchak_2026", BHISHMA.slug],
      ["margashirsha_month_2026", MONTH.slug],
      ["december_vrat_2026", "december-2026-vrat-tyohar-calendar"],
    ] as const) {
      const cta = UPCOMING_VRAT_CTAS.find((c) => c.id === id)!;
      const end = html(React.createElement(PartnerEndCard, { lang: "en", slug, upcomingVratId: id }));
      const hi = html(React.createElement(PartnerEndCard, { lang: "hi", slug, upcomingVratId: id }));
      assert.equal(hrefs(end).length, 1);
      assert.equal(new URL(hrefs(end)[0]).pathname, cta.path);
      assert.deepEqual(params(hrefs(end)[0]), utm(cta.campaign, slug));
      assert.match(end, /height:148px/);
      assert.match(end, /min-height:148px/);
      assert.match(end, /max-height:148px/);
      assert.ok(end.includes("Sponsored"));
      assert.ok(end.includes(cta.text.en.endCard));
      assert.ok(hi.includes(cta.text.hi.endCard));
      for (const anchor of Array.from(end.matchAll(/<a [^>]*>/g))) {
        assert.match(anchor[0], /rel="sponsored noopener"/);
      }
      for (const lang of ["en", "hi"] as const) {
        const blob = Object.values(cta.text[lang]).join("\n");
        assert.equal(/\bfree\b|मुफ्त|मुफ़्त/i.test(blob), false, id);
      }
    }
    assert.equal(
      ctaText("dev_uthani_ekadashi_2026", "en"),
      "Dev Uthani Ekadashi 2026 (20 to 21 Nov): date and parana time on Pocket Jyotish"
    );
    assert.equal(
      ctaText("dev_uthani_ekadashi_2026", "hi"),
      "देवउठनी एकादशी 2026 (20 से 21 नवंबर): तिथि और पारण समय, Pocket Jyotish पर"
    );
    assert.equal(ctaText("bhishma_panchak_2026", "en"), "Bhishma Panchak 2026 (20 to 24 Nov): dates and puja vidhi on Pocket Jyotish");
    assert.equal(ctaText("bhishma_panchak_2026", "hi"), "भीष्म पंचक 2026 (20 से 24 नवंबर): तिथि और पूजा विधि, Pocket Jyotish पर");
    assert.equal(ctaText("margashirsha_month_2026", "en"), "Margashirsha month 2026: vrat and festival dates on Pocket Jyotish");
    assert.equal(ctaText("december_vrat_2026", "en"), "December 2026: vrat and tyohar dates on Pocket Jyotish");
    assert.equal(ctaText("december_vrat_2026", "hi"), "दिसंबर 2026: व्रत और त्योहार की तिथियां, Pocket Jyotish पर");
    const soft = { slug: "gurugram-cafe-notes", title: "Gurugram cafe notes for the weekend", category: "Lifestyle" };
    assert.equal(isHardNewsStory(soft), false);
    assert.equal(sponsoredEndModeForStory(soft, NOV20_NOON), slugHash(soft.slug) % 2 === 1 ? "b" : "a");
    const metro = { slug: "gurugram-metro-extension", title: "Gurugram metro extension gets approval", category: "Gurugram" };
    assert.equal(isHardNewsStory(metro), true);
    assert.equal(sponsoredEndModeForStory(metro, NOV20_NOON), null);
    assert.equal(showDevDeepawaliVaranasiPartner(
      { slug: "varanasi-ghats-cleaned", title: "Varanasi ghats cleaned before the weekend", category: "Varanasi" },
      NOV20_NOON
    ), true);
    assert.equal(upcomingVratForStory(DD, NOV20_NOON), null);
    assert.equal(festivalPartnerCtaFor(DD, NOV24_LAST)?.id, "vaikuntha_2026");
  });
});

function ctaText(id: string, lang: "en" | "hi"): string {
  return UPCOMING_VRAT_CTAS.find((c) => c.id === id)!.text[lang].endCard;
}
