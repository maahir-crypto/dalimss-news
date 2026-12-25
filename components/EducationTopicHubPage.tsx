import Head from "next/head";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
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
import { DNE_NAME, DNE_OG_IMAGE } from "@/lib/educationBrand";
import {
  EDUCATION_TOPICS,
  educationTopicIsIndexable,
  getEducationTopic,
} from "@/lib/educationTopics";
import { listingArchiveRobots } from "@/lib/pagination";
import type { EducationTopicHubProps } from "@/lib/educationTopicHub";

export default function EducationTopicHubPage({
  topicSlug,
  articles,
  totalCount,
  siblingCounts,
  page = 1,
}: EducationTopicHubProps & { page?: number }) {
  const topic = getEducationTopic(topicSlug);
  if (!topic) return null;
  const path = `/education/${topic.slug}`;
  const canonicalUrl = `${SITE_URL}${path}`;
  const indexable = educationTopicIsIndexable(totalCount);
  const latestIso = latestArticleIso(articles);
  const ogImage = articles[0]?.mediaUrl ? absoluteImageUrl(articles[0].mediaUrl) : DNE_OG_IMAGE;
  const itemList = itemListSchema(
    articles.map((article) => ({
      name: decodeEntities(article.title),
      url: `${SITE_URL}${articlePath(article.slug)}`,
    }))
  );
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: topic.seoTitle,
    description: topic.description,
    url: canonicalUrl,
    inLanguage: "en-IN",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@type": "Thing", name: topic.name },
    mainEntity: itemList,
    ...(latestIso ? { dateModified: latestIso } : {}),
    publisher: { "@type": "NewsMediaOrganization", "@id": ORGANIZATION_ID, name: SITE_NAME },
  };
  const siblings = EDUCATION_TOPICS.filter(
    (item) => item.slug !== topic.slug && educationTopicIsIndexable(siblingCounts[item.slug] || 0)
  );

  return (
    <>
      <Head>
        <title>{topic.seoTitle}</title>
        {(!indexable || listingArchiveRobots(page)) && (
          <meta
            name="robots"
            key="robots"
            content={listingArchiveRobots(page) || "noindex, follow"}
          />
        )}
        <meta name="description" content={topic.description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:title" content={topic.seoTitle} />
        <meta property="og:description" content={topic.description} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:locale" content="en_IN" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@dalimss_news" />
        <meta name="twitter:title" content={topic.seoTitle} />
        <meta name="twitter:description" content={topic.description} />
        <meta name="twitter:image" content={ogImage} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema).replace(/</g, "\\u003c") }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList).replace(/</g, "\\u003c") }}
        />
      </Head>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Breadcrumbs
          listName={`${topic.name} News breadcrumb`}
          items={[
            { name: DNE_NAME, href: "/category/education" },
            { name: `${topic.name} News`, href: path },
          ]}
        />
        <header className="mb-8 border-b-2 border-red-600 pb-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-red-700">
            {DNE_NAME}
          </p>
          <h1 className="font-serif text-3xl font-bold text-gray-900 md:text-4xl">{topic.h1}</h1>
          <p className="mt-3 max-w-3xl text-gray-600">{topic.intro}</p>
          <p className="mt-1 text-xs text-gray-400">
            {totalCount} {totalCount === 1 ? "story" : "stories"}
            {totalCount > articles.length ? `, newest ${articles.length} listed` : ""}
          </p>
          <HubUpdatedTime iso={latestIso} className="mt-1 text-xs text-gray-500" />
          <p className="mt-3">
            <Link href="/category/education" className="text-sm font-semibold text-red-600 hover:text-red-700">
              All education news today
            </Link>
          </p>
        </header>

        {articles.length === 0 ? (
          <p className="py-16 text-center text-lg text-gray-500">
            No {topic.name} stories are published yet.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {articles.map((article) => (
              <ArticleCard key={article.id} article={article} variant="horizontal" />
            ))}
          </div>
        )}

        {siblings.length > 0 ? (
          <nav aria-label="Education topics" className="mt-10 border-t border-gray-200 pt-6">
            <h2 className="mb-3 font-serif text-lg font-bold text-gray-900">More exam and board news</h2>
            <div className="flex flex-wrap gap-3">
              {siblings.map((item) => (
                <Link
                  key={item.slug}
                  href={`/education/${item.slug}`}
                  className="rounded border border-gray-200 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
                >
                  {item.name} news
                </Link>
              ))}
            </div>
          </nav>
        ) : null}
      </div>
    </>
  );
}
