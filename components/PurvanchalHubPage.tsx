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

const HUB_INTRO = "Dalimss News का पूर्वांचल डेस्क वाराणसी न्यूजरूम से क्षेत्र के 16 जिलों की खबरें आप तक पहुंचाता है। आधिकारिक स्रोतों के आधार पर यहां परीक्षा, नौकरी, स्कूल की सूचना, बिजली आपूर्ति, मौसम, मंडी, ट्रेन और सड़कों से जुड़ी उपयोगी खबरें मिलती हैं। वाराणसी शहर की खबरें वाराणसी समाचार पेज पर पढ़ें।";

// The shared query requires Hindi and a Purvanchal category; districts also
// match their slug prefix or English district name in tags. No FAQ schema.
export default function PurvanchalHubPage({ districtSlug, articles, page, totalPages, totalCount }: PurvanchalHubProps) {
  const district = PURVANCHAL_DISTRICTS.find((item) => item.slug === districtSlug);
  const path = district ? `/purvanchal-news/${district.slug}` : "/purvanchal-news";
  const h1 = district ? `${district.nameHi} समाचार: आज की ताजा खबरें` : "पूर्वांचल समाचार: आज की ताजा खबरें";
  const description = district
    ? `Dalimss News पर ${district.nameHi} की परीक्षा, नौकरी, स्कूल, बिजली, मौसम और परिवहन से जुड़ी ताजा खबरें आधिकारिक स्रोतों के साथ पढ़ें।`
    : HUB_INTRO;
  const baseTitle = district
    ? `${district.nameHi} समाचार: ${district.nameEn} News in Hindi | Dalimss News`
    : "पूर्वांचल समाचार: गोरखपुर, आजमगढ़ की ताजा खबरें | Dalimss News";
  const canonicalPath = listingPath(path, page);
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const pageTitle = page > 1 ? `${baseTitle}, पृष्ठ ${page}` : baseTitle;
  const alternates = hreflangLinks({ path: canonicalPath, language: "hi" });

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": ["WebPage", "CollectionPage"],
    name: pageTitle,
    description,
    url: canonicalUrl,
    inLanguage: "hi",
    isPartOf: {
      "@id": WEBSITE_ID,
    },
    publisher: {
      "@id": ORGANIZATION_ID,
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
            {description}
          </p>
          <p className="mt-1 text-xs text-gray-400">
            {totalCount} खबर{totalCount === 1 ? "" : "ें"}
          </p>
        </header>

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
      </div>
    </>
  );
}
