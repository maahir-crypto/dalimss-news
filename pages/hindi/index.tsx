import { PURVANCHAL_DISTRICTS } from "@/lib/purvanchal";
import HubAppDownloads from "@/components/HubAppDownloads";
import { GetServerSideProps } from "next";
import Head from "next/head";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { Pagination } from "@/components/Pagination";
import { hindiArticleWhere } from "@/lib/articleLanguage";
import { hreflangLinks } from "@/lib/hreflang";
import {
  LISTING_PAGE_SIZE,
  listingExcerpt,
  listingPath,
  parsePageParam,
} from "@/lib/pagination";
import prisma from "@/lib/prisma";
import {
  DEFAULT_OG_IMAGE,
  ORGANIZATION_ID,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
  canonicalArticleSlug,
  canonicalAuthorName,
} from "@/lib/seo";
import { decodeEntities } from "@/lib/decodeEntities";
import HubUpdatedTime from "@/components/HubUpdatedTime";
import { latestArticleIso } from "@/lib/hubSeo";
import { listingHtmlCacheTag, setPublicPageCache } from "@/lib/publicCache";
import { Article } from "@/types";

interface Props {
  articles: Article[];
  page: number;
  totalPages: number;
  totalCount: number;
  htmlLang: "hi";
}

const PAGE_DESCRIPTION =
  "Dalimss News की सभी हिंदी खबरों का संग्रह: पूर्वांचल और पूर्वी उत्तर प्रदेश समेत शिक्षा, नागरिक मुद्दों और अन्य विषयों की रिपोर्ट, नई खबरें पहले।";

export default function HindiSectionPage({
  articles,
  page,
  totalPages,
  totalCount,
}: Props) {
  const canonicalPath = listingPath("/hindi", page);
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const pageTitle =
    page > 1
      ? `हिंदी समाचार, पृष्ठ ${page} | ${SITE_NAME}`
      : `हिंदी समाचार: आज की ताजा हिंदी न्यूज़ | ${SITE_NAME}`;
  const latestIso = page === 1 ? latestArticleIso(articles) : null;
  const alternates = hreflangLinks({ path: canonicalPath, language: "hi" });

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": ["WebPage", "CollectionPage"],
    name: pageTitle,
    description: PAGE_DESCRIPTION,
    url: canonicalUrl,
    inLanguage: "hi",
    ...(latestIso ? { dateModified: latestIso } : {}),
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
        position: (page - 1) * LISTING_PAGE_SIZE + index + 1,
        url: `${SITE_URL}/articles/${canonicalArticleSlug(article.slug)}`,
        name: decodeEntities(article.title),
      })),
    },
  };

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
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
            href={`${SITE_URL}${listingPath("/hindi", page - 1)}`}
          />
        )}
        {page < totalPages && (
          <link rel="next" href={`${SITE_URL}/hindi?page=${page + 1}`} />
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
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={DEFAULT_OG_IMAGE} />
        <meta property="og:locale" content="hi_IN" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:site" content="@dalimss_news" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
        <meta name="twitter:image" content={DEFAULT_OG_IMAGE} />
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
          items={[{ name: "हिंदी समाचार", href: canonicalPath }]}
        />

        <header className="mb-8 border-b-2 border-red-600 pb-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h1 className="font-serif text-3xl font-bold text-gray-900 md:text-4xl">
              हिंदी समाचार
            </h1>
            <Link
              href="/hindi/feed.xml"
              className="text-sm font-semibold text-red-600 hover:text-red-700"
            >
              आरएसएस
            </Link>
          </div>
          <p className="mt-2 max-w-3xl text-sm text-gray-600">
            यह सभी हिंदी खबरों का संग्रह है, जिसमें पूर्वांचल और पूर्वी उत्तर प्रदेश के साथ अन्य विषयों की रिपोर्ट भी मिलती हैं। सभी खबरें प्रकाशन के क्रम में नीचे पढ़ें। जिले और विषय के अनुसार स्थानीय सूचनाएं खोजने के लिए पूर्वांचल समाचार पृष्ठ खोलें।
          </p>
          <nav aria-label="स्थानीय समाचार" className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-red-700">
            <Link href="/purvanchal-news">पूर्वांचल समाचार</Link>
            <Link href="/varanasi-news">वाराणसी समाचार</Link>
          </nav>
          <p className="mt-1 text-xs text-gray-400">
            {`${totalCount} ${totalCount === 1 ? "खबर" : "खबरें"}`}
          </p>
          <HubUpdatedTime iso={latestIso} lang="hi" />
        </header>

        {articles.length === 0 ? (
          <p className="py-16 text-center text-xl text-gray-400">
            अभी यहां कोई हिंदी खबर नहीं है.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            <h2 className="font-serif text-xl font-bold text-gray-900">
              ताजा खबरें
            </h2>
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
          pathname="/hindi"
          labels={{
            summary: `पृष्ठ ${page} / ${totalPages}`,
            previous: "पिछला",
            next: "अगला",
            nav: "पृष्ठ",
          }}
        />

        {page === 1 && (
          <>
            <nav aria-label="पूर्वांचल के जिले" className="mt-8 border-t border-gray-200 pt-5">
              <h2 className="mb-3 font-serif text-xl font-bold text-gray-900">पूर्वांचल के जिलों की खबरें</h2>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-red-700">
                {PURVANCHAL_DISTRICTS.map((district) => (
                  <Link key={district.slug} href={"/purvanchal-news/" + district.slug}>
                    {district.nameHi} समाचार
                  </Link>
                ))}
              </div>
            </nav>
            <HubAppDownloads city="purvanchal" lang="hi" placement="hindi" />
          </>
        )}
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps<Props> = async (
  context
) => {
  const page = parsePageParam(context.query.page);
  if (page === null) return { notFound: true };
  if (page === 1 && context.query.page !== undefined) {
    return {
      redirect: { destination: "/hindi", permanent: true },
    };
  }

  try {
    const totalCount = await prisma.article.count({ where: hindiArticleWhere });
    const totalPages =
      totalCount === 0 ? 0 : Math.ceil(totalCount / LISTING_PAGE_SIZE);
    if (totalCount > 0 && page > totalPages) return { notFound: true };

    const rows = await prisma.article.findMany({
      where: hindiArticleWhere,
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * LISTING_PAGE_SIZE,
      take: LISTING_PAGE_SIZE,
      select: {
        id: true,
        slug: true,
        title: true,
        content: true,
        mediaUrl: true,
        mediaType: true,
        readTimeInMinutes: true,
        category: true,
        customAuthor: true,
        createdAt: true,
        language: true,
      },
    });

    const articles: Article[] = rows.map((article) => ({
      id: article.id,
      slug: article.slug,
      title: article.title,
      content: listingExcerpt(article.content),
      mediaUrl: article.mediaUrl,
      mediaType: article.mediaType as Article["mediaType"],
      createdAt: article.createdAt.toISOString(),
      authorName: canonicalAuthorName(
        article.customAuthor || "Dalimss News Desk"
      ),
      authorAvatarUrl: "",
      readTimeInMinutes: article.readTimeInMinutes,
      claps: 0,
      commentsCount: 0,
      category: article.category,
      language: article.language,
    }));

    setPublicPageCache(context.req, context.res, listingHtmlCacheTag("/hindi"));
    return {
      props: {
        articles,
        page,
        totalPages,
        totalCount,
        htmlLang: "hi",
      },
    };
  } catch (error) {
    console.error("Error fetching Hindi articles:", error);
    return {
      props: {
        articles: [],
        page: 1,
        totalPages: 0,
        totalCount: 0,
        htmlLang: "hi",
      },
    };
  }
};
