import HubReadingGuide from "@/components/HubReadingGuide";
import HubAppDownloads from "@/components/HubAppDownloads";
import Head from "next/head";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Pagination } from "@/components/Pagination";
import { PURVANCHAL_DISTRICTS } from "@/lib/purvanchal";
import type { PurvanchalHubProps } from "@/lib/purvanchalHub";
import { hreflangLinks } from "@/lib/hreflang";
import {
  TOPIC_HUB_PAGE_SIZE,
  listingPath,
} from "@/lib/pagination";
import {
  DEFAULT_OG_IMAGE,
  HUB_BREADCRUMB_LIST_NAMES,
  ORGANIZATION_ID,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
  canonicalArticleSlug,
} from "@/lib/seo";
import { decodeEntities } from "@/lib/decodeEntities";
import HubUpdatedTime from "@/components/HubUpdatedTime";
import { PURVANCHAL_HUB_FAQS } from "@/lib/purvanchalToday";
import { articlePath } from "@/lib/publicPaths";
import {
  latestArticleIso,
  purvanchalHubCopy,
  purvanchalOlderStoriesCopy,
} from "@/lib/hubSeo";

// The shared query requires Hindi and a Purvanchal category; districts also
// match their slug prefix or English district name in tags. FAQ (visible and
// FAQPage schema) only on page 1 of the main hub, never on district pages.
export default function PurvanchalHubPage({ districtSlug, articles, page, totalPages, totalCount, today }: PurvanchalHubProps) {
  const district = PURVANCHAL_DISTRICTS.find((item) => item.slug === districtSlug);
  const path = district ? `/purvanchal-news/${district.slug}` : "/purvanchal-news";
  const copy = purvanchalHubCopy(district);
  const older = page > 1 ? purvanchalOlderStoriesCopy(district, page) : null;
  const h1 = older ? older.h1 : copy.h1;
  const description = older ? older.description : copy.metaDescription;
  const baseTitle = older ? older.title : copy.title;
  const latestIso = page === 1 ? latestArticleIso(articles) : null;
  const canonicalPath = listingPath(path, page);
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const pageTitle = baseTitle;
  const alternates = hreflangLinks({ path: canonicalPath, language: "hi" });
  const showFaq = !district && page === 1;
  const faqSchema = showFaq
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        inLanguage: "hi",
        mainEntity: PURVANCHAL_HUB_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      }
    : null;

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": ["WebPage", "CollectionPage"],
    name: pageTitle,
    description,
    url: canonicalUrl,
    inLanguage: "hi",
    ...(latestIso ? { dateModified: latestIso } : {}),
    isPartOf: {
      "@id": WEBSITE_ID,
    },
    spatialCoverage: district
      ? {
          "@type": "AdministrativeArea",
          name: district.nameHi,
          alternateName: [`${district.nameEn} district`, district.nameEn],
          containedInPlace: { "@type": "State", name: "Uttar Pradesh" },
        }
      : {
          "@type": "AdministrativeArea",
          name: "पूर्वांचल",
          alternateName: ["Purvanchal", "Eastern Uttar Pradesh", "पूर्वी उत्तर प्रदेश"],
          containedInPlace: { "@type": "State", name: "Uttar Pradesh" },
        },
    publisher: {
      "@type": "NewsMediaOrganization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      areaServed: {
        "@type": "AdministrativeArea",
        name: "पूर्वांचल",
        alternateName: ["Purvanchal", "Eastern Uttar Pradesh", "पूर्वी उत्तर प्रदेश"],
      },
    },
    about: district
      ? {
          "@type": "AdministrativeArea",
          name: district.nameHi,
          alternateName: [`${district.nameEn} district`, district.nameEn],
          containedInPlace: { "@type": "State", name: "Uttar Pradesh" },
        }
      : {
          "@type": "AdministrativeArea",
          name: "पूर्वांचल",
          alternateName: ["Purvanchal", "Eastern Uttar Pradesh", "पूर्वी उत्तर प्रदेश"],
          containedInPlace: { "@type": "State", name: "Uttar Pradesh" },
        },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: articles.length,
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: (page - 1) * TOPIC_HUB_PAGE_SIZE + index + 1,
        url: `${SITE_URL}/articles/${canonicalArticleSlug(article.slug)}`,
        name: decodeEntities(article.title),
      })),
    },
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        {totalCount === 0 && <meta name="robots" content="noindex,follow" />}
        <meta name="description" content={description} />
        <link rel="canonical" href={canonicalUrl} />
        {alternates.map((alternate) => (
          <link
            key={`${alternate.hrefLang}-${alternate.href}`}
            rel="alternate"
            hrefLang={alternate.hrefLang}
            href={alternate.href}
          />
        ))}
        {page > 1 && (
          <link
            rel="prev"
            href={`${SITE_URL}${listingPath(path, page - 1)}`}
          />
        )}
        {page < totalPages && (
          <link rel="next" href={`${SITE_URL}${listingPath(path, page + 1)}`} />
        )}
        <link
          rel="alternate"
          type="application/rss+xml"
          title="हिंदी समाचार"
          href={`${SITE_URL}/hindi/feed.xml`}
        />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={DEFAULT_OG_IMAGE} />
        <meta property="og:locale" content="hi_IN" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:site" content="@dalimss_news" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={description} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(collectionSchema).replace(/</g, "\\u003c"),
          }}
        />
        {faqSchema ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
            }}
          />
        ) : null}
      </Head>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8" lang="hi">
        <Breadcrumbs
          homeLabel="होम"
          navLabel="नेविगेशन पथ"
          listName={
            district
              ? `${district.nameEn} News breadcrumb`
              : HUB_BREADCRUMB_LIST_NAMES["/purvanchal-news"]
          }
          items={[
            { name: "हिंदी", href: "/hindi" },
            { name: "पूर्वांचल", href: "/purvanchal-news" },
            ...(district ? [{ name: district.nameHi, href: path }] : []),
          ]}
        />

        <header className="mb-8 border-b-2 border-red-600 pb-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h1 className="font-serif text-3xl font-bold text-gray-900 md:text-4xl">
              {h1}
            </h1>
            <Link
              href="/hindi/feed.xml"
              className="text-sm font-semibold text-red-600 hover:text-red-700"
            >
              आरएसएस
            </Link>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">
            {copy.intro}
          </p>
          <p className="mt-2 text-sm">
            <Link href="/app" className="font-semibold text-red-700 underline underline-offset-2" data-hub-app-link="purvanchal">
              Dalimss News के फ्री ऐप में पूर्वांचल की खबरें 60 शब्दों में पढ़ें
            </Link>
          </p>
          <HubUpdatedTime iso={latestIso} lang="hi" />
          <p className="mt-1 text-xs text-gray-400">
            {`${totalCount} ${totalCount === 1 ? "खबर" : "खबरें"}`}
          </p>
        </header>

        {today && today.items.length > 0 ? (
          <section aria-labelledby="purvanchal-today-heading" className="mb-8">
            <h2
              id="purvanchal-today-heading"
              className="mb-3 border-b border-red-600 pb-2 font-serif text-lg font-bold text-gray-900"
            >
              {today.heading}
            </h2>
            <ol className="m-0 list-none space-y-2 p-0">
              {today.items.map((item) => (
                <li key={item.slug} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <Link href={articlePath(item.slug)} className="font-semibold text-gray-900 hover:text-red-700">
                    {decodeEntities(item.title)}
                  </Link>
                  <time dateTime={item.dateTime} className="whitespace-nowrap text-xs text-gray-500">
                    {item.label}
                  </time>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {!district && page === 1 && <HubReadingGuide hub="purvanchal" articles={articles} />}

        <nav aria-label="समाचार अनुभाग" className="mb-5 flex flex-wrap gap-4 text-red-700">
          <Link href="/hindi">हिंदी समाचार</Link>
          <Link href="/varanasi-news">वाराणसी समाचार</Link>
          {district && <Link href="/purvanchal-news">पूर्वांचल समाचार</Link>}
        </nav>
        <nav aria-label="पूर्वांचल के जिले" className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {PURVANCHAL_DISTRICTS.filter((item) => item.slug !== districtSlug).map((item) => (
            <Link key={item.slug} href={`/purvanchal-news/${item.slug}`} className="rounded border border-gray-200 px-3 py-2 text-red-700 hover:bg-red-50">
              {item.nameHi} समाचार
            </Link>
          ))}
        </nav>

        {articles.length === 0 ? (
          <p className="py-16 text-center text-xl text-gray-400">
            जल्द ही यहां ताजा खबरें उपलब्ध होंगी।
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {articles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                variant="horizontal"
              />
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          pathname={path}
          labels={{
            summary: `पृष्ठ ${page} / ${totalPages}`,
            previous: "पिछला",
            next: "अगला",
            nav: "पृष्ठ",
          }}
        />

        {page === 1 && <HubAppDownloads city="purvanchal" lang="hi" placement={district ? "purvanchal_" + district.slug : "purvanchal"} districtName={district?.nameHi} />}

        {showFaq ? (
          <section className="mt-10 border-t border-gray-200 pt-8">
            <h2 className="mb-5 font-serif text-xl font-bold text-gray-900 md:text-2xl">
              अक्सर पूछे जाने वाले सवाल
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {PURVANCHAL_HUB_FAQS.map((faq) => (
                <div key={faq.question} className="rounded-lg border border-gray-100 p-5">
                  <h3 className="mb-2 font-bold text-gray-900">{faq.question}</h3>
                  <p className="text-sm leading-relaxed text-gray-600">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
