import Head from "next/head";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ORGANIZATION_ID, SITE_NAME, SITE_URL, WEBSITE_ID } from "@/lib/seo";
import {
  APP_JOBS_URL,
  APP_PLAY_LISTING_URL,
  APP_STORE_LISTING_URL,
  APP_WEB_URL,
  appPlayUrl,
  appStoreUrl,
} from "@/lib/appCta";

const pageTitle = `Dalimss News app for Android and iPhone | ${SITE_NAME}`;
const pageDescription =
  "The Dalimss News app brings news in 60 words, with sources, plus Local Jobs. Free on Android and iPhone, and also on the web.";

const APP_PAGE_LINK = {
  medium: "footer",
  campaign: "india",
  content: "app_page",
} as const;

const APP_PAGE_PLAY_URL = appPlayUrl(APP_PAGE_LINK);
const APP_PAGE_STORE_URL = appStoreUrl(APP_PAGE_LINK);

const STORE_BUTTON =
  "inline-flex min-h-[44px] items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-semibold leading-tight text-white !no-underline hover:bg-gray-800";

export default function AppPage() {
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
        description: pageDescription,
        url: canonicalUrl,
        applicationCategory: "NewsApplication",
        operatingSystem: "ANDROID, IOS",
        installUrl: [APP_PLAY_LISTING_URL, APP_STORE_LISTING_URL],
        downloadUrl: [APP_PLAY_LISTING_URL, APP_STORE_LISTING_URL],
        sameAs: [APP_PLAY_LISTING_URL, APP_STORE_LISTING_URL, APP_WEB_URL],
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
        publisher: { "@id": ORGANIZATION_ID },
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
        <meta property="og:image" content={`${SITE_URL}/logo.png`} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:site" content="@dalimss_news" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(pageSchema) }}
        />
      </Head>

      <main className="bg-white">
        <div className="container mx-auto px-4 max-w-3xl pt-10 pb-14">
          <Breadcrumbs items={[{ name: "Get the app", href: "/app" }]} />
          <h1 className="mt-6 text-3xl md:text-4xl font-bold leading-tight text-gray-900">
            The Dalimss News app
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-gray-800">
            News in 60 words, with sources. Free app for Android and iPhone.
          </p>
          <p className="mt-3 text-base leading-relaxed text-gray-700">
            The app is free to install from Google Play on Android and from the App Store on iPhone.
            It peaked at No. 55 in India&apos;s App Store News top free chart.
          </p>
          <p className="mt-3 text-base leading-relaxed text-gray-700">
            Local Jobs is a new section in the app for Varanasi, Gurugram and Purvanchal vacancies.{" "}
            <a
              href={APP_JOBS_URL}
              rel="noopener"
              className="font-semibold text-red-700 underline underline-offset-2"
            >
              Open Local Jobs
            </a>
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
          </div>
          <p className="mt-5 text-base text-gray-700">
            Prefer a browser?{" "}
            <a
              href={APP_WEB_URL}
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
