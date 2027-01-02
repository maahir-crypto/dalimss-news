import LatestStories from "@/components/LatestStories";
import { ListingPager } from "@/components/ListingPager";
import Head from "next/head";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { decodeEntities } from "@/lib/decodeEntities";
import { englishHubOlderStoriesCopy } from "@/lib/hubSeo";
import {
  hubPageShowsLeadRail,
  listingArchiveRobots,
  listingPath,
  listingRelHrefs,
  withPageSuffix,
} from "@/lib/pagination";
import { articlePath } from "@/lib/publicPaths";
import {
  HUB_BREADCRUMB_LIST_NAMES,
  ORGANIZATION_ID,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
  absoluteImageUrl,
  formatDateIST,
  itemListSchema,
  toISOWithTZ,
} from "@/lib/seo";
import { TopicHubProps } from "@/lib/topicHubs";
import { appHubLink } from "@/lib/appCta";
import { FEATURED_IMAGE_HEIGHT, FEATURED_IMAGE_WIDTH } from "@/lib/featuredImageSize";

export default function TopicHubPage({
  hub,
  articles,
  latestUpdate,
  latestArticles,
  cityToday,
  page,
  totalPages,
}: TopicHubProps) {
  const canonicalPath = listingPath(hub.canonicalPath, page);
  const appLink = appHubLink(hub.slug);
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const baseTitle =
    hub.seoTitle || `${hub.title} - Latest Verified Updates | ${SITE_NAME}`;
  const older = page > 1 ? englishHubOlderStoriesCopy(hub.title, page) : null;
  const pageTitle = older ? older.title : withPageSuffix(baseTitle, page);
  const description = older ? older.description : withPageSuffix(hub.description, page);
  const rel = listingRelHrefs(hub.canonicalPath, page, totalPages);
  const heading = older ? older.h1 : hub.h1 || hub.title;
  const heroArticle = articles[0];
  const ogImage = heroArticle
    ? absoluteImageUrl(heroArticle.mediaUrl)
    : `${SITE_URL}/logo.png`;
  const latestUpdateIso = latestUpdate ? toISOWithTZ(latestUpdate) : null;
  const latestUpdateLabel = latestUpdate
    ? formatDateIST(latestUpdate, {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    : "Updates automatically";

  const storyItems = articles.map((article) => ({
    name: decodeEntities(article.title),
    url: `${SITE_URL}${articlePath(article.slug)}`,
  }));
  const itemList = itemListSchema(storyItems);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: pageTitle,
    description,
    url: canonicalUrl,
    inLanguage: "en-IN",
    isPartOf: {
      "@id": WEBSITE_ID,
    },
    mainEntity: itemList,
    ...(hub.place
      ? {
          about: {
            "@type": "City",
            name: hub.place.name,
            ...(hub.place.alternateName?.length
              ? { alternateName: hub.place.alternateName }
              : {}),
            ...(hub.place.containedIn
              ? {
                  containedInPlace: {
                    "@type": "State",
                    name: hub.place.containedIn,
                  },
                }
              : {}),
          },
        }
      : {}),
    ...(latestUpdateIso ? { dateModified: latestUpdateIso } : {}),
    ...(hub.place
      ? {
          spatialCoverage: {
            "@type": "City",
            name: hub.place.name,
            ...(hub.place.alternateName?.length
              ? { alternateName: hub.place.alternateName }
              : {}),
            ...(hub.place.containedIn
              ? {
                  containedInPlace: {
                    "@type": "State",
                    name: hub.place.containedIn,
                  },
                }
              : {}),
          },
        }
      : {}),
    publisher: {
      "@type": "NewsMediaOrganization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo-square.png`,
        width: 512,
        height: 512,
      },
      ...(hub.place
        ? {
            areaServed: {
              "@type": "City",
              name: hub.place.name,
              ...(hub.place.alternateName?.length
                ? { alternateName: hub.place.alternateName }
                : {}),
            },
          }
        : {}),
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: hub.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonicalUrl} />
        {listingArchiveRobots(page) && (
          <meta name="robots" key="robots" content={listingArchiveRobots(page)!} />
        )}
        {rel.prev && <link rel="prev" href={rel.prev} />}
        {rel.next && <link rel="next" href={rel.next} />}
        {hub.feedPath && (
          <link
            rel="alternate"
            type="application/rss+xml"
            title={`${hub.title} RSS Feed`}
            href={`${SITE_URL}${hub.feedPath}`}
          />
        )}
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={ogImage} />
        {heroArticle?.mediaUrl ? (
          <>
            <meta property="og:image:width" content={String(FEATURED_IMAGE_WIDTH)} />
            <meta property="og:image:height" content={String(FEATURED_IMAGE_HEIGHT)} />
          </>
        ) : null}
        <meta property="og:locale" content="en_IN" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@dalimss_news" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      </Head>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          listName={HUB_BREADCRUMB_LIST_NAMES[hub.canonicalPath]}
          items={[{ name: hub.title, href: canonicalPath }]}
        />

        <header className="border-b-2 border-red-600 pb-4 mb-8">
          <p className="text-xs uppercase tracking-wide text-red-600 font-bold mb-2">
            Dalimss News topic hub
          </p>
          <h1 className="text-3xl md:text-4xl font-bold font-serif text-gray-900">
            {heading}
            {!older && hub.titleHi && (
              <span className="text-red-600"> | {hub.titleHi}</span>
            )}
          </h1>
          <p className="text-gray-600 mt-3 max-w-3xl">{hub.intro || hub.description}</p>
          {hub.introLink ? (
            <p className="mt-3">
              <Link
                href={hub.introLink.href}
                className="text-sm font-semibold text-red-600 hover:text-red-700"
              >
                {hub.introLink.label}
              </Link>
            </p>
          ) : null}
          <p className="text-xs text-gray-500 mt-3">
            Last updated:{" "}
            {latestUpdateIso ? (
              <time dateTime={latestUpdateIso}>
                {latestUpdateLabel} IST
              </time>
            ) : (
              latestUpdateLabel
            )}
          </p>
        </header>

        {hubPageShowsLeadRail(page) && cityToday && cityToday.items.length > 0 ? (
          <section aria-labelledby="city-today-heading" className="mb-8">
            <h2
              id="city-today-heading"
              className="mb-3 border-b border-red-600 pb-2 font-serif text-lg font-bold text-gray-900"
            >
              {cityToday.heading}
            </h2>
            <ol className="m-0 list-none space-y-2 p-0">
              {cityToday.items.map((item) => (
                <li
                  key={item.slug}
                  className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5"
                >
                  <Link
                    href={articlePath(item.slug)}
                    className="font-semibold text-gray-900 hover:text-red-700"
                  >
                    {decodeEntities(item.title)}
                  </Link>
                  <time
                    dateTime={item.dateTime}
                    className="whitespace-nowrap text-xs text-gray-500"
                  >
                    {item.label}
                  </time>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {hubPageShowsLeadRail(page) ? (
          <LatestStories stories={latestArticles} />
        ) : null}

        {articles.length === 0 ? (
          <section className="py-16 text-center">
            <p className="text-gray-500 text-lg">
              No matching reports are published yet.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-block text-red-600 font-semibold hover:text-red-700"
            >
              Send a news tip
            </Link>
          </section>
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
            <div className="lg:col-span-8">
              <ArticleCard article={articles[0]} variant="horizontal" />
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {articles.slice(1, 7).map((article) => (
                  <ArticleCard
                    key={article.id}
                    article={article}
                    variant="vertical"
                  />
                ))}
              </div>
            </div>

            <aside className="lg:col-span-4">
              <div className="border border-gray-100 rounded-lg p-5 bg-gray-50">
                <h2 className="text-lg font-bold font-serif text-gray-900 border-b border-red-600 pb-2 mb-4">
                  Important Background
                </h2>
                <div className="flex flex-col gap-3">
                  {hub.backgroundLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-sm font-semibold text-gray-700 hover:text-red-600"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </section>
        )}

        {articles.length > 7 && (
          <section className="mb-12">
            <h2 className="text-xl md:text-2xl font-bold font-serif text-gray-900 border-b border-gray-200 pb-2 mb-6">
              Latest Verified Reports
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.slice(7).map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  variant="vertical"
                />
              ))}
            </div>
          </section>
        )}

        <ListingPager
          page={page}
          pathname={hub.canonicalPath}
          hasMore={page < totalPages}
        />

        {appLink && page === 1 && (
          <p className="mb-8 border-t border-gray-200 pt-5 text-base text-gray-800">
            {appLink.text}{" "}
            <a
              href={appLink.href}
              rel="noopener"
              className="font-semibold text-red-700 underline underline-offset-2"
            >
              {appLink.label}
            </a>
            {". "}
            <Link href="/app" className="font-semibold text-red-700 underline underline-offset-2" data-hub-app-link="topic">
              Download the Dalimss News app for Android and iPhone
            </Link>
          </p>
        )}
        {!appLink && page === 1 && (
          <p className="mb-8 border-t border-gray-200 pt-5 text-base text-gray-800">
            <Link href="/app" className="font-semibold text-red-700 underline underline-offset-2" data-hub-app-link="topic">
              Read 60-word news in the free Dalimss News app
            </Link>
          </p>
        )}

        <section className="border-t border-gray-200 pt-8">
          <h2 className="text-xl md:text-2xl font-bold font-serif text-gray-900 mb-5">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {hub.faqs.map((faq) => (
              <div key={faq.question} className="border border-gray-100 rounded-lg p-5">
                <h3 className="font-bold text-gray-900 mb-2">{faq.question}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
