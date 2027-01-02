import Head from "next/head";
import type { GetServerSideProps } from "next";
import Link from "next/link";
import { loadAppLatestStories, type AppLatestStory } from "@/lib/appLatestStories";
import { listingHtmlCacheTag, setPublicPageCache } from "@/lib/publicCache";
import HubUpdatedTime from "@/components/HubUpdatedTime";
import { latestArticleIso } from "@/lib/hubSeo";
import { articlePath } from "@/lib/publicPaths";
import { decodeEntities } from "@/lib/decodeEntities";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ORGANIZATION_ID, SITE_NAME, SITE_URL, WEBSITE_ID } from "@/lib/seo";
import {
  APP_HOME_DEEP_LINK,
  APP_JOBS_URL,
  APP_PLAY_LISTING_URL,
  APP_QR_GET_URL,
  APP_STORE_LISTING_URL,
  APP_WEB_URL,
  appGetUrl,
  appPlayUrl,
  appStoreUrl,
} from "@/lib/appCta";
import { APP_QR_PATH, APP_QR_SIZE } from "@/lib/appQrSvg";

const pageTitle = "Dalimss News App: Hyperlocal News in 60 Words";
const pageDescription =
  "Download the free Dalimss News app for 60-word local news in Hindi and English from Varanasi, Gurugram and 700+ Indian districts."

const APP_SCREENS = [
  {
    path: "/app-screens/en-01-city-news.webp",
    alt: "Dalimss News app showing a local news short from Varanasi",
    caption: "Local news in 60 words",
  },
  {
    path: "/app-screens/en-04-sources.webp",
    alt: "Dalimss News app showing the source link on a news short",
    caption: "A source link on each news short",
  },
  {
    path: "/app-screens/en-07-language.webp",
    alt: "Dalimss News app showing the same story in English and Hindi",
    caption: "Read in Hindi or English",
  },
];

const APP_PAGE_FAQS = [
  {
    question: "Is the Dalimss News app a Varanasi news app and Gurugram news app?",
    answer:
      "Yes. The Dalimss News app is a local news app India readers can use for Varanasi, Gurugram and 700+ district updates in 60 words, with sources in English and Hindi.",
  },
  {
    question: "Is the Dalimss News app free on Android and iPhone?",
    answer:
      "Yes. Dalimss News is free to install on Android via Google Play and on iPhone and iPad via the Apple App Store, and also works in any browser at app.dalimss.news. It reached No. 29 on India's App Store News chart on 1 January 2027 and No. 77 in News & Magazines on Google Play on 30 December 2026.",
  },
  {
    question: "Does the Dalimss News app include a local jobs app?",
    answer:
      "Yes. Local Jobs is the local jobs app inside Dalimss News, with a bilingual board of 150+ live listings across Varanasi and Gurugram.",
  },
  {
    question: "Which languages and places does the Dalimss News app cover?",
    answer:
      "The app offers short local news in Hindi and English. Readers can choose from more than 700 districts across India, and each news card names its source.",
  },
  {
    question: "Do I need an account to read news in the Dalimss News app?",
    answer:
      "No. Choose Hindi or English and select your city or use your location to start reading. You can sign in with Google or Apple if you want to save reactions or get alerts.",
  },
  {
    question: "Where do the news shorts in the Dalimss News app come from?",
    answer:
      "News shorts are based on official sources, such as district administrations, power and water utilities, municipal bodies, police and development authorities, together with Dalimss News reporting. Each short links to the full story or the original notice.",
  }
];

const APP_PAGE_LINK = {
  medium: "inline",
  campaign: "india",
  content: "app_page",
  placement: "app_page",
} as const;

const APP_PAGE_PLAY_URL = appPlayUrl(APP_PAGE_LINK);
const APP_PAGE_STORE_URL = appStoreUrl(APP_PAGE_LINK);

const STORE_BUTTON =
  "inline-flex min-h-[44px] items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-semibold leading-tight text-white !no-underline hover:bg-gray-800";

type Props = { latestStories: AppLatestStory[] };

export default function AppPage({ latestStories }: Props) {
  const canonicalUrl = `${SITE_URL}/app`;
  const pageSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: pageTitle,
        description: pageDescription,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": `${canonicalUrl}#app` },
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "MobileApplication",
        "@id": `${canonicalUrl}#app`,
        name: "Dalimss News",
        alternateName: "Dalimss News App",
        description: pageDescription,
        url: canonicalUrl,
        image: `${SITE_URL}/logo-square.png`,
        applicationCategory: "NewsApplication",
        operatingSystem: "ANDROID, IOS",
        inLanguage: ["en-IN", "hi-IN"],
        countriesSupported: "IN",
        screenshot: APP_SCREENS.map((screen) => SITE_URL + screen.path),
        installUrl: [APP_PLAY_LISTING_URL, APP_STORE_LISTING_URL],
        downloadUrl: [APP_PLAY_LISTING_URL, APP_STORE_LISTING_URL],
        sameAs: [APP_PLAY_LISTING_URL, APP_STORE_LISTING_URL, APP_WEB_URL],
        featureList: [
          "60-word hyperlocal news with sources in English and Hindi",
          "Coverage across 700+ Indian districts including Varanasi and Gurugram",
          "Bilingual Local Jobs board with 150+ live listings",
          "Power cut alerts, official notices and Dalimss videos",
          "Weather, air quality and mandi price updates where data is available",
          "Save stories to read later and share stories on WhatsApp",
        ],
        softwareHelp: {
          "@type": "CreativeWork",
          url: `${SITE_URL}/contact`,
        },
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        publisher: { "@id": ORGANIZATION_ID },
      },
      {
        "@type": "FAQPage",
        "@id": `${canonicalUrl}#faq`,
        mainEntity: APP_PAGE_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
    ],
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={`${SITE_URL}/app-screens/dalimss-news-app-share.jpg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@dalimss_news" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <meta name="twitter:image" content={`${SITE_URL}/app-screens/dalimss-news-app-share.jpg`} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
        />
      </Head>

      <main className="bg-white">
        <div className="container mx-auto px-4 max-w-3xl pt-10 pb-14">
          <Breadcrumbs items={[{ name: "App", href: "/app" }]} />
          <h1 className="mt-6 text-3xl md:text-4xl font-bold leading-tight text-gray-900">
            Dalimss News App: Hyperlocal News in 60 Words
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-gray-800">
            Read local news in 60-word updates with the source named on each story.
            The free Dalimss News app covers Varanasi, Gurugram and districts across India
            in Hindi and English, on Android and iPhone. Choose a city to start reading,
            or explore the full website reports below before installing.
          </p>
          <p className="mt-3 text-base leading-relaxed text-gray-700">
            Ranked <strong>No. 29 on India&apos;s App Store News chart</strong> on 1 January 2027
            (Top 30) and <strong>No. 77 in News &amp; Magazines on Google Play India</strong> on
            30 December 2026 (Top 100).{" "}
            <Link
              href="/articles/dalimss-news-app-app-store-news-chart-60-india"
              className="font-semibold text-red-700 underline underline-offset-2"
            >
              Read the chart milestone report
            </Link>
            .
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-3">
            <a
              href={APP_PAGE_PLAY_URL}
              rel="noopener"
              className={STORE_BUTTON}
              data-app-store="google-play"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="currentColor">
                <path d="M3.6 2.3c-.3.3-.5.8-.5 1.4v16.6c0 .6.2 1.1.5 1.4l.1.1 9.3-9.3v-.2L3.7 2.2l-.1.1z" />
                <path d="M16.1 15.6 13 12.5v-.2l3.1-3.1.1.1 3.7 2.1c1 .6 1 1.6 0 2.2l-3.8 2z" />
                <path d="m16.2 15.5-3.2-3.2-9.4 9.4c.3.4.9.4 1.5.1l11.1-6.3" />
                <path d="M16.2 8.5 5.1 2.2c-.6-.3-1.2-.3-1.5.1l9.4 9.4 3.2-3.2z" />
              </svg>
              <span>Get it on Google Play</span>
            </a>
            <a
              href={APP_PAGE_STORE_URL}
              rel="noopener"
              className={STORE_BUTTON}
              data-app-store="app-store"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="currentColor">
                <path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.8-2.2c.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.9zM14.1 5.8c.6-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.2-.5 2.8-1.3z" />
              </svg>
              <span>Download on the App Store</span>
            </a>
            <a
              href={appGetUrl("site_app")}
              rel="noopener"
              className="inline-flex min-h-[44px] items-center px-2 text-sm font-semibold text-red-700 hover:text-red-800"
            >
              Open in App
            </a>
          </div>

          <section aria-labelledby="app-screens-heading" className="mt-8" data-app-screens="true">
            <h2 id="app-screens-heading" className="text-xl font-bold text-gray-900">
              See the Dalimss News app
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {APP_SCREENS.map((screen, index) => (
                <figure key={screen.path} className={`m-0 ${index === 2 ? "hidden sm:block" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={screen.path}
                    alt={screen.alt}
                    width={432}
                    height={768}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full rounded-lg"
                  />
                  <figcaption className="mt-1 text-center text-xs text-gray-600">{screen.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>

          <h2 className="mt-8 text-xl font-bold text-gray-900">
            Varanasi news app and Gurugram news app
          </h2>
          <p className="mt-2 text-base leading-relaxed text-gray-700">
            Follow Varanasi, Gurugram and India news in 60-word updates, with the source named on
            each story. City traffic, weather, power cut notices and civic alerts sit next to the
            day&apos;s reporting.{" "}
            <Link href="/varanasi-news" className="font-semibold text-red-700 underline underline-offset-2">
              Varanasi News
            </Link>
            {" · "}
            <Link href="/gurugram-news" className="font-semibold text-red-700 underline underline-offset-2">
              Gurugram News
            </Link>
            {" · "}
            <Link href="/purvanchal-news" className="font-semibold text-red-700 underline underline-offset-2">
              Purvanchal Hindi News
            </Link>
          </p>

          <h2 className="mt-8 text-xl font-bold text-gray-900">How to start reading</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-6 text-base leading-relaxed text-gray-700">
            <li>Install the free app from Google Play or the App Store, or open the web app.</li>
            <li>Choose Hindi or English.</li>
            <li>Choose your city or use your location.</li>
            <li>Swipe through the day&apos;s local news, save stories for later or share them on WhatsApp.</li>
          </ol>
          <p className="mt-3 text-base leading-relaxed text-gray-700">
            Depending on your district, the app also shows weather, air quality and mandi price
            updates. Dalimss News videos matched to your city play inside the app.
          </p>

          {latestStories.length > 0 && (
            <section aria-labelledby="app-latest-heading" className="mt-8 border-t border-gray-200 pt-6">
              <h2 id="app-latest-heading" className="text-xl font-bold text-gray-900">Latest reports from Dalimss News</h2>
              <p className="mt-2 text-sm text-gray-700">
                Open a full Dalimss News report on the website below. For a local reading list, choose Varanasi, Gurugram or the Hindi district coverage linked above.
              </p>
              <HubUpdatedTime iso={latestArticleIso(latestStories)} />
              <ul className="mt-4 space-y-3">
                {latestStories.map((story) => (
                  <li key={story.slug}>
                    <Link href={articlePath(story.slug)} className="font-semibold text-red-700 underline underline-offset-2">
                      {decodeEntities(story.title)}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm"><Link href="/category/education" className="font-semibold text-red-700 underline">Browse education notices and exam news</Link></p>
            </section>
          )}

          <h2 className="mt-8 text-xl font-bold text-gray-900">Local jobs app</h2>
          <p className="mt-2 text-base leading-relaxed text-gray-700">
            Local Jobs is a bilingual English and Hindi hyperlocal jobs board inside the app, with
            150+ live listings across Varanasi and Gurugram. Categories include Healthcare,
            Schools and Teaching, IT and Corporate, Hospitality, Real Estate, and Government or PSU
            openings, plus admit card and result updates. Vetted employers carry a Verified by
            Dalimss News badge. Applying uses free Google or Apple sign-in.
          </p>
          <p className="mt-3 text-base leading-relaxed text-gray-700">
            <a
              href={APP_JOBS_URL}
              rel="noopener"
              className="font-semibold text-red-700 underline underline-offset-2"
            >
              Open Local Jobs
            </a>
            {" · "}
            <Link href="/jobs" className="font-semibold text-red-700 underline underline-offset-2">
              Read local job stories
            </Link>
          </p>

          <h2 className="mt-8 text-xl font-bold text-gray-900">
            Local alerts and news in Hindi and English
          </h2>
          <p className="mt-2 text-base leading-relaxed text-gray-700">
            Choose your city or district to read short local news in Hindi or English.
            The app also brings together power cut schedules, official notices, warnings
            and Dalimss videos, with the source shown on every news card.
          </p>

          {APP_QR_PATH && APP_QR_SIZE > 0 ? (
            <a
              href={APP_QR_GET_URL}
              rel="noopener"
              className="mt-8 hidden w-fit flex-col items-center gap-1 md:flex"
              data-app-qr="site_qr"
            >
              <svg
                aria-hidden="true"
                viewBox={`0 0 ${APP_QR_SIZE} ${APP_QR_SIZE}`}
                className="h-[104px] w-[104px] bg-white"
                shapeRendering="crispEdges"
              >
                <path d={APP_QR_PATH} fill="#111827" />
              </svg>
              <span className="text-xs text-gray-600">Scan to get the app</span>
            </a>
          ) : null}

          <section className="mt-10 border-t border-gray-200 pt-6">
            <h2 className="text-xl font-bold text-gray-900">Dalimss News app questions</h2>
            <dl className="mt-4 space-y-4">
              {APP_PAGE_FAQS.map((faq) => (
                <div key={faq.question}>
                  <dt className="font-semibold text-gray-900">{faq.question}</dt>
                  <dd className="mt-1 text-gray-700">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </section>

          <p className="mt-5 text-base text-gray-700">
            Prefer a browser?{" "}
            <a
              href={APP_HOME_DEEP_LINK}
              rel="noopener"
              className="font-semibold text-red-700 underline underline-offset-2"
            >
              Open the web app at app.dalimss.news
            </a>
            .
          </p>
        </div>
      </main>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async (context) => {
  try {
    const latestStories = await loadAppLatestStories();
    setPublicPageCache(context.req, context.res, listingHtmlCacheTag("/app"));
    return { props: { latestStories } };
  } catch {
    console.error("Unable to load latest app stories.");
    context.res.setHeader("Cache-Control", "private, no-store");
    return { props: { latestStories: [] } };
  }
};
