import Head from "next/head";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ORGANIZATION_ID, SITE_NAME, SITE_URL, WEBSITE_ID } from "@/lib/seo";
import {
  APP_PLAY_LISTING_URL,
  APP_WEB_URL,
  appPlayUrl,
} from "@/lib/appCta";

const pageTitle = `Dalimss News app for Android | ${SITE_NAME}`;
const pageDescription =
  "The Dalimss News app brings news in 60 words, with sources. Free on Android, and also on the web.";

const APP_PAGE_PLAY_URL = appPlayUrl({
  medium: "footer",
  campaign: "india",
  content: "app_page",
});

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
        operatingSystem: "ANDROID",
        installUrl: APP_PLAY_LISTING_URL,
        downloadUrl: APP_PLAY_LISTING_URL,
        sameAs: [APP_WEB_URL],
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
            News in 60 words, with sources. Free Android app.
          </p>
          <p className="mt-3 text-base leading-relaxed text-gray-700">
            The app is free to install from Google Play.
          </p>
          <p className="mt-6">
            <a
              href={APP_PAGE_PLAY_URL}
              rel="noopener"
              className="inline-block rounded-md bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800"
            >
              Get it on Google Play
            </a>
          </p>
          <p className="mt-5 text-base text-gray-700">
            No Android phone?{" "}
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
