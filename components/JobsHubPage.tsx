import Head from "next/head";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import AppInstallCta from "@/components/AppInstallCta";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import HubUpdatedTime from "@/components/HubUpdatedTime";
import { decodeEntities } from "@/lib/decodeEntities";
import { latestArticleIso } from "@/lib/hubSeo";
import { articlePath } from "@/lib/publicPaths";
import {
  ORGANIZATION_ID,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
  absoluteImageUrl,
  itemListSchema,
} from "@/lib/seo";
import { appCtaForJobsHub } from "@/lib/appCta";
import {
  JOBS_GURUGRAM_PATH,
  JOBS_PATH,
  JOBS_VARANASI_PATH,
  jobsFaqs,
  jobsHubCopy,
  jobsHubPath,
  type JobsHubProps,
} from "@/lib/jobsHub";

export default function JobsHubPage({
  city,
  articles,
  totalCount,
  latestIso,
}: JobsHubProps) {
  const copy = jobsHubCopy(city);
  const path = jobsHubPath(city);
  const canonicalUrl = `${SITE_URL}${path}`;
  const faqs = jobsFaqs(city);
  const updatedIso = latestIso || latestArticleIso(articles);
  const ogImage = articles[0]?.mediaUrl
    ? absoluteImageUrl(articles[0].mediaUrl)
    : `${SITE_URL}/logo.png`;
  const itemList = itemListSchema(
    articles.map((article) => ({
      name: decodeEntities(article.title),
      url: `${SITE_URL}${articlePath(article.slug)}`,
    }))
  );
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: copy.seoTitle,
    description: copy.description,
    url: canonicalUrl,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@type": "Thing", name: copy.h1 },
    mainEntity: itemList,
    ...(updatedIso ? { dateModified: updatedIso } : {}),
    publisher: {
      "@type": "NewsMediaOrganization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
    },
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
  const cta = appCtaForJobsHub(
    city === "varanasi" ? "varanasi" : city === "gurugram" ? "gurgaon" : "generic"
  );
  const crumbs =
    city === "varanasi"
      ? [
          { name: "Jobs", href: JOBS_PATH },
          { name: "Varanasi jobs", href: JOBS_VARANASI_PATH },
        ]
      : city === "gurugram"
        ? [
            { name: "Jobs", href: JOBS_PATH },
            { name: "Gurugram jobs", href: JOBS_GURUGRAM_PATH },
          ]
        : [{ name: "Jobs", href: JOBS_PATH }];

  return (
    <>
      <Head>
        <title>{copy.seoTitle}</title>
        <meta name="description" content={copy.description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:title" content={copy.seoTitle} />
        <meta property="og:description" content={copy.description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:locale" content="en_IN" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@dalimss_news" />
        <meta name="twitter:title" content={copy.seoTitle} />
        <meta name="twitter:description" content={copy.description} />
        <meta name="twitter:image" content={ogImage} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(collectionSchema).replace(/</g, "\\u003c"),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
          }}
        />
      </Head>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs listName="Jobs breadcrumb" items={crumbs} />
        <header className="mb-8 border-b-2 border-red-600 pb-4">
          <h1 className="font-serif text-3xl font-bold text-gray-900 md:text-4xl">
            {copy.h1}
          </h1>
          <p className="mt-3 max-w-3xl text-gray-600">{copy.intro}</p>
          <p className="mt-1 text-xs text-gray-400">
            {totalCount} {totalCount === 1 ? "story" : "stories"}
            {totalCount > articles.length ? `, newest ${articles.length} listed` : ""}
          </p>
          <HubUpdatedTime iso={updatedIso} className="mt-1 text-xs text-gray-500" />
          <p className="mt-3 flex flex-wrap gap-3 text-sm font-semibold">
            {city !== "varanasi" ? (
              <Link href={JOBS_VARANASI_PATH} className="text-red-600 hover:text-red-700">
                Varanasi jobs
              </Link>
            ) : null}
            {city !== "gurugram" ? (
              <Link href={JOBS_GURUGRAM_PATH} className="text-red-600 hover:text-red-700">
                Gurugram jobs
              </Link>
            ) : null}
            {city ? (
              <Link href={JOBS_PATH} className="text-red-600 hover:text-red-700">
                All local jobs
              </Link>
            ) : null}
          </p>
        </header>

        {articles.length === 0 ? (
          <p className="py-16 text-center text-lg text-gray-500">
            No job stories are published yet.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} variant="horizontal" />
            ))}
          </div>
        )}

        <AppInstallCta cta={cta} />

        <section className="mt-10 border-t border-gray-200 pt-6">
          <h2 className="mb-3 font-serif text-lg font-bold text-gray-900">
            Local jobs questions
          </h2>
          <dl className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="font-semibold text-gray-900">{faq.question}</dt>
                <dd className="mt-1 text-gray-700">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
