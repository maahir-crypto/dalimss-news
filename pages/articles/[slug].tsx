import LatestStories from "@/components/LatestStories";
import { latestStories, type LatestStory } from "@/lib/latestStories";
import { DUPLICATE_ARTICLE_CANONICALS, duplicateCanonicalSlug } from "@/lib/duplicateArticles";
import React from "react";
import { GetStaticProps, GetStaticPaths } from "next";
import { useSession } from "next-auth/react";
import prisma from "../../lib/prisma";
import * as RMarkdownModule from "react-markdown";
import * as rRawModule from "rehype-raw";
import { rehypeAdSlots } from "@/lib/rehypeAdSlots";
import { articleLinkRel } from "@/lib/articleLinkRel";
import { rehypeFigureGallery } from "@/lib/rehypeFigureGallery";
import { rehypeInstagramEmbed } from "@/lib/rehypeInstagramEmbed";
import { parseInstagramPermalink } from "@/lib/instagramEmbed";
import ArticleGallery from "@/components/ArticleGallery";
import InstagramEmbedFacade from "@/components/InstagramEmbedFacade";

const getDefault = (m: any) =>
  m && typeof m.default === "function" ? m.default : null;

const ReactMarkdown = getDefault(RMarkdownModule);
const rehypeRaw = getDefault(rRawModule);

function rehypeDecodeEntities() {
  const walk = (node: {
    type?: string;
    value?: string;
    children?: unknown[];
  }) => {
    if (!node || typeof node !== "object") return;
    if (node.type === "text" && typeof node.value === "string") {
      node.value = decodeEntities(node.value);
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        walk(child as { type?: string; value?: string; children?: unknown[] });
      }
    }
  };

  return (tree: { type?: string; value?: string; children?: unknown[] }) => {
    walk(tree);
  };
}

interface MediaItem {
  url: string;
  type: "image" | "video";
}

interface RelatedArticleData {
  id: number;
  slug: string;
  title: string;
  mediaUrl: string | null;
  createdAt: string;
  category: string | null;
  customAuthor: string | null;
}

interface Article {
  id: number;
  slug: string;
  title: string;
  content: string | null;
  createdAt: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
  mediaUrl?: string | null;
  mediaType?: string | null;
  mediaItems?: MediaItem[] | null;
  readTimeInMinutes?: number | null;
  corrections?: { id?: string | number; date?: string | null; note?: string | null; text?: string | null }[] | null;
  customAuthor?: string | null;
  authorType?: string | null;
  authorJobTitle?: string | null;
  authorOrganization?: string | null;
  category?: string | null;
  sourceUrl?: string | null;
  sourceUrls?: unknown;
  reportingBasis?: string | null;
  language?: string | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  tags?: string | null;
  imageAltText?: string | null;
  imageCaption?: string | null;
}

interface Props {
  article?: Article | null;
  relatedArticles: RelatedArticleData[];
  latestArticles: LatestStory[];
  authorStats?: AuthorPublicationStats | null;
  /** CMS author record. Photo and bio are used for guests. Never invented. */
  authorRecord?: { bio: string | null; imageUrl: string | null } | null;
  bodyContent?: string | null;
  /**
   * Published rows used to pair this story with its English or Hindi version.
   * Null when the lookup did not run.
   */
  translationArticles?: {
    slug: string;
    language?: string | null;
    published?: boolean;
  }[] | null;
  /**
   * City hub link. Chosen in getStaticProps so the anchor is in the first HTML.
   * Civic Gurugram and Varanasi stories use the "news today" label here.
   */
  cityHubLink?: { href: string; label: string } | null;
  educationTopicLinks?: { href: string; label: string }[];
  localTopicLinks?: { href: string; label: string }[];
  /**
   * Civic tracker link for a Varanasi story in a civic group.
   * Chosen in getStaticProps so the anchor is in the first HTML.
   * Omitted when the slug prefix is Gurugram.
   */
  civicUpdatesLink?: { href: string; label: string } | null;
}

import Head from "next/head";
import ShareButton from "@/components/ShareButton";
import PreferredSourceButton from "@/components/PreferredSourceButton";
import { ArticleJsonLd } from "@/components/ArticleJsonLd";
import { readTimeMinutes } from "@/lib/readTime";
import { CorrectionNotice } from "@/components/CorrectionNotice";
import { DealDisclosure } from "@/components/DealDisclosure";
import { AuthorBox } from "@/components/AuthorBox";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { findArticleRedirectSlug } from "@/lib/legacySlug";
import { articleCityAnchors } from "@/lib/civicUpdates";
import {
  articlePath,
  sectionPath,
} from "@/lib/publicPaths";
import { rankRelatedStories, relatedSearchTerms, specificRelatedCategories } from "@/lib/relatedStoryRanking";
import { RelatedArticles } from "@/components/RelatedArticles";
import AdSlot from "@/components/AdSlot";
import AppInstallCta from "@/components/AppInstallCta";
import MobileArticleAppBanner from "@/components/MobileArticleAppBanner";
import { appPlayUrl as mobileBannerPlayUrl, appStoreUrl as mobileBannerStoreUrl, APP_UTM_SOURCE_STORY } from "@/lib/appCta";
import { appCtaForStory, appCtaPlacement } from "@/lib/appCta";
import { rehypeAppMidSlot } from "@/lib/appMidSlot";
import {
  SITE_URL,
  stripForMeta,
  authorSlug,
  ARTICLE_SLUG_REDIRECTS,
  toISOWithTZ,
  canonicalAuthorName,
  articleMetaDescription,
  articleModifiedAt,
  articleWasMeaningfullyUpdated,
  formatDateIST,
  isNewsroomByline,
  articleBreadcrumbName,
  metaTitleIsTruncatedHeadline,
  articleDocumentTitle,
} from "@/lib/seo";
import { articleBreadcrumbCategory, getCategoriesByDbValue } from "@/lib/categories";
import { articleDistrictBreadcrumb, articleHubLinks } from "@/lib/articleHubLinks";
import {
  DNE_NAME,
  articleShareImage,
  educationDocumentTitle,
  educationKickerLabel,
} from "@/lib/educationBrand";
import { isEducationPrimaryArticle } from "@/lib/educationPrimary";
import { isDealArticle } from "@/lib/dealArticles";
import { priceHubLinkForArticle } from "@/lib/priceHubs";
import {
  isLegacyDailyPriceList,
  LEGACY_PRICE_LIST_ROBOTS,
} from "@/lib/legacyPriceList";
import { normalizeImageCaption } from "@/lib/imageCaption";
import { normalizeArticleSources } from "@/lib/articleSources";
import { getAuthorBox } from "@/lib/authorBoxes";
import { articleAuthorView, publicAuthorName } from "@/lib/guestAuthor";
import {
  getAuthorPublicationStats,
  type AuthorPublicationStats,
} from "@/lib/authorStats";
import { decodeEntities } from "@/lib/decodeEntities";
import { hreflangLinks, translationCandidateSlugs } from "@/lib/hreflang";
import { resolveStaleRelativeTitle } from "@/lib/staleRelativeTitle";
import Image from "next/image";
import ArticleLeadImage from "@/components/ArticleLeadImage";
import { EducationBrandBand } from "@/components/EducationBrandBand";
import { isOptimizableImageSrc } from "@/lib/optimizableImage";

const ArticlePage: React.FC<Props> = ({
  article,
  relatedArticles,
  latestArticles,
  authorStats = null,
  authorRecord = null,
  bodyContent = null,
  translationArticles = null,
  cityHubLink = null,
  civicUpdatesLink = null,
  educationTopicLinks = [],
  localTopicLinks = [],
}) => {
  const { data: session } = useSession();
  
  if (!article) {
    return (
      <div className="max-w-3xl mx-auto py-24 text-center text-xl text-white">
        Article not found or has been removed.
      </div>
    );
  }

  const seoDescription = articleMetaDescription(article);
  const publishedAt = article.publishedAt || article.createdAt;
  const modifiedAt = articleModifiedAt(publishedAt, article.updatedAt);
  const showUpdated = articleWasMeaningfullyUpdated(publishedAt, article.updatedAt);
  const publishedLabel = formatDateIST(publishedAt, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  const updatedLabel = modifiedAt
    ? formatDateIST(modifiedAt, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
    : "";

  const categories = getCategoriesByDbValue(article.category);
  const breadcrumbCategory = articleBreadcrumbCategory(
    article.category,
    article.slug
  );
  const moreCityNews = cityHubLink;
  const isOpinion = categories.some((category) => category.slug === "opinion");
  const sources = normalizeArticleSources(article.sourceUrls);
  const visibleSources = [
    ...sources,
    ...(article.sourceUrl &&
    !sources.some((source) => source.url === article.sourceUrl)
      ? [{ label: "Primary source", url: article.sourceUrl }]
      : []),
  ];

  // Author URL
  const authorName = canonicalAuthorName(
    article.customAuthor || "Dalimss News Desk"
  );
  const sourcesText = [
    article.reportingBasis,
    ...visibleSources.map((source) => source.label),
  ]
    .filter(Boolean)
    .join("\n");
  const isEducationArticle = isEducationPrimaryArticle({
    category: article.category,
    slug: article.slug,
    tags: article.tags,
    customAuthor: article.customAuthor,
    authorType: article.authorType,
    reportingBasis: article.reportingBasis,
    sourcesText,
  });
  const shareImage = articleShareImage({
    mediaUrl: article.mediaUrl,
    category: article.category,
    slug: article.slug,
    educationPrimary: isEducationArticle,
  });
  const authorView = articleAuthorView({
    customAuthor: article.customAuthor,
    authorType: article.authorType,
    authorJobTitle: article.authorJobTitle,
    authorOrganization: article.authorOrganization,
    category: article.category,
    tags: article.tags,
    reportingBasis: article.reportingBasis,
    sourcesText,
    language: article.language,
    storyCount: authorStats?.storyCount,
    bio: authorRecord?.bio,
    imageUrl: authorRecord?.imageUrl,
  });
  const authorPath = authorView.authorPath;
  const authorUrl = `${SITE_URL}${authorPath}`;
  const curatedAuthor = authorView.curated;
  const newsroomByline = authorView.newsroom;
  const displayName = authorView.guest ? authorView.name : authorName;
  const guestCard = authorView.guest && !authorView.joint ? authorView : null;
  const guestPhoto = authorView.photoUrl;

  const canonicalUrl = `${SITE_URL}${articlePath(
    duplicateCanonicalSlug(article.slug)
  )}`;
  const rawTitle = decodeEntities(article.title);
  // Stale relative-day words ("today", "this weekend", Hindi आज/कल, …) are
  // resolved on the server at render time so H1, og:title, document title and
  // JSON-LD headline stay in sync without a hydration mismatch.
  const plainTitle = resolveStaleRelativeTitle(rawTitle, publishedAt);
  const plainAlt = decodeEntities(article.imageAltText || article.title);
  const breadcrumbTitle = articleBreadcrumbName(article.metaTitle, plainTitle);
  const districtBreadcrumb = articleDistrictBreadcrumb(article);
  const rawMetaTitle = article.metaTitle
    ? resolveStaleRelativeTitle(decodeEntities(article.metaTitle), publishedAt)
    : null;
  // A CMS meta title that is only a cut-down copy of the headline must not
  // replace it: the Open Graph title should match the H1.
  const seoTitle = metaTitleIsTruncatedHeadline(article.metaTitle, rawTitle)
    ? stripForMeta(plainTitle, 110)
    : stripForMeta(rawMetaTitle || plainTitle, 110);
  // Only the document title is shortened. H1, og:title, and the headline stay full.
  const documentTitle = isEducationArticle
    ? educationDocumentTitle(rawMetaTitle ? seoTitle : plainTitle)
    : articleDocumentTitle(
        rawMetaTitle ? seoTitle : plainTitle,
        !rawMetaTitle
      );
  const readMinutes = article.content
    ? readTimeMinutes(article.content)
    : article.readTimeInMinutes;
  const guestCount = curatedAuthor?.contributors?.length ?? 1;
  const guestWithoutSources = Boolean(
    curatedAuthor?.guest && visibleSources.length === 0
  );
  const isHindi = article.language === "hi";
  // Pocket Jyotish partner units were removed on 11 Dec 2026 (Maahir: replace
  // them with Dalimss News app promotion). The app box takes the end-of-story
  // spot, and one mid-article app box takes the spot of the in-article widget.
  const appCta = appCtaForStory(article);
  const appCtaMid = appCtaForStory(article, "article_mid");
  const appCtaSlot = appCta
    ? appCtaPlacement({
        hasLatestStories: latestArticles.length > 0,
        hasRelatedBlock:
          relatedArticles.length > 0 || Boolean(priceHubLinkForArticle(article)),
      })
    : null;
  const renderedBody =
    bodyContent ||
    article.content ||
    (isHindi ? "सामग्री उपलब्ध नहीं है." : "No content available.");
  const priceHubLink = priceHubLinkForArticle(article);
  const categoryTags = categories.filter((category, index, list) => {
    const label = (isHindi && category.nameHi ? category.nameHi : category.name)
      .trim()
      .toLowerCase();
    return (
      list.findIndex((other) => {
        const otherLabel = (
          isHindi && other.nameHi ? other.nameHi : other.name
        )
          .trim()
          .toLowerCase();
        return otherLabel === label;
      }) === index
    );
  });
  const alternates = hreflangLinks({
    path: articlePath(article.slug),
    language: isHindi ? "hi" : "en",
    articles: translationArticles ?? undefined,
  });
  const cap = normalizeImageCaption(decodeEntities(article.imageCaption), {
    slug: article.slug,
    publishedAt: article.publishedAt ?? article.createdAt,
  });
  let assignedLeadSummary = false;

  return (
    <>
      {isEducationArticle ? <EducationBrandBand /> : null}
      <article
      className="relative mx-auto max-w-3xl px-6 py-8 text-gray-900"
      lang={article.language === "hi" ? "hi" : "en"}
    >
      <Head>
        <title>{documentTitle}</title>
        <meta name="description" content={seoDescription} />
        {isLegacyDailyPriceList(article) ? (
          <meta name="robots" key="robots" content={LEGACY_PRICE_LIST_ROBOTS} />
        ) : (
          <meta name="robots" key="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        )}
        <link rel="canonical" href={canonicalUrl} />
        {alternates.map((alternate) => (
          <link
            key={`${alternate.hrefLang}-${alternate.href}`}
            rel="alternate"
            hrefLang={alternate.hrefLang}
            href={alternate.href}
          />
        ))}

        {/* Open Graph - Essential for WhatsApp/Facebook */}
        <meta property="og:site_name" content="Dalimss News" />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={shareImage.url} />
        <meta property="og:image:secure_url" content={shareImage.url} />
        <meta property="og:image:width" content={String(shareImage.width)} />
        <meta property="og:image:height" content={String(shareImage.height)} />
        <meta property="og:image:alt" content={shareImage.fallback ? DNE_NAME : plainAlt} />
        <meta property="og:locale" content={article.language === "hi" ? "hi_IN" : "en_IN"} />
        
        {/* Article specific Meta tags */}
        <meta property="article:published_time" content={toISOWithTZ(publishedAt)} />
        <meta property="article:modified_time" content={toISOWithTZ(modifiedAt || article.createdAt)} />
        {article.customAuthor && <meta property="article:author" content={displayName} />}
        {article.category && <meta property="article:section" content={article.category} />}
        {article.tags && article.tags.split(",").map((t: string, i: number) => (
          <meta key={i} property="article:tag" content={t.trim()} />
        ))}
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@dalimss_news" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
        <meta name="twitter:image" content={shareImage.url} />
      </Head>

      {/* JSON-LD Structured Data */}
      <ArticleJsonLd
        article={article}
        authorUrl={authorUrl}
        authorProfile={curatedAuthor}
        authorImage={guestPhoto || null}
        description={seoDescription}
        headline={plainTitle}
      />

      {/* Breadcrumbs */}
      <Breadcrumbs
        homeLabel={isHindi ? "होम" : "Home"}
        navLabel={isHindi ? "नेविगेशन पथ" : "Breadcrumb"}
        listName={
          isEducationArticle ? "Dalimss News Education breadcrumb" : undefined
        }
        items={[
          ...(isEducationArticle
            ? [{ name: DNE_NAME, href: sectionPath("education") }]
            : breadcrumbCategory
              ? [{
                  name: breadcrumbCategory.slug === "purvanchal" ? "पूर्वांचल समाचार" : educationKickerLabel(breadcrumbCategory, isHindi),
                  href: sectionPath(breadcrumbCategory.slug),
                }]
              : []),
          ...(districtBreadcrumb && !isEducationArticle && breadcrumbCategory?.slug === "purvanchal" ? [districtBreadcrumb] : []),
          { name: breadcrumbTitle, href: articlePath(article.slug) },
        ]}
      />

      {/* EDIT & DELETE BUTTONS (ADMIN ONLY) */}
      {session && session.user && (session.user.role === "admin" || session.user.role === "editor" || session.user.email === "admin@dalimss.com" || session.user.email === "sushantgaurav@dalimss.com" || session.user.email === "dalimsssushant@gmail.com") && (
        <div className="flex justify-end mb-4 gap-4">
          <a
            href={`/articles/${article.slug}/edit`}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Edit Article
          </a>
          <button
            onClick={async () => {
              if (!confirm("Are you sure you want to delete this article?")) return;
          
              const res = await fetch("/api/articles/delete", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ slug: article.slug }),
              });
          
              const data = await res.json();
              if (data.success) {
                window.location.href = "/articles";
              } else {
                alert("Delete failed: " + data.error);
              }
            }}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            Delete Article
          </button>
        </div>
      )}

      {/* HEADER */}
      <header>
        {categoryTags.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            {categoryTags.map((category) => (
              <a
                key={category.slug}
                href={sectionPath(category.slug)}
                className="text-[11px] font-semibold uppercase tracking-[0.14em] text-red-700 hover:text-red-800"
              >
                {educationKickerLabel(category, isHindi)}
              </a>
            ))}
          </div>
        )}
        <h1 className="mb-3 font-serif text-4xl font-bold leading-tight text-gray-900 md:text-[2.6rem] md:leading-[1.15]">
          {plainTitle}
        </h1>
        {guestWithoutSources ? (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {isHindi ? (
              <>
                <strong>{isOpinion ? "राय:" : "अतिथि लेख:"}</strong> यह एक अतिथि
                लेख है. विचार लेखक के अपने हैं.
              </>
            ) : (
              <>
                <strong>{isOpinion ? "Guest opinion." : "Guest feature."}</strong>{" "}
                {guestCount > 1
                  ? "The views are the authors' own."
                  : "The views are the author's own."}
              </>
            )}
          </div>
        ) : isOpinion && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            {isHindi ? (
              <>
                <strong>राय:</strong> यह लेख लेखक के विश्लेषण या विचार को
                दर्शाता है. तथ्यों को नीचे दिए गए स्रोतों से जांचें.
              </>
            ) : (
              <>
                <strong>Opinion:</strong> This article reflects the writer&apos;s
                analysis or viewpoint. Factual claims should be assessed against
                the linked source material below.
              </>
            )}
          </div>
        )}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <a
              href={authorPath}
              className="font-bold text-gray-900 hover:text-red-700 transition-colors"
            >
              {isHindi ? displayName : `By ${displayName}`}
            </a>
            <span className="text-gray-300" aria-hidden="true">·</span>
            <time dateTime={toISOWithTZ(publishedAt)} className="text-gray-500">
              {publishedLabel} IST
            </time>
            {showUpdated && modifiedAt && (
              <>
                <span className="text-gray-300" aria-hidden="true">·</span>
                <time dateTime={toISOWithTZ(modifiedAt)} className="text-gray-500">
                  Updated: {updatedLabel} IST
                </time>
              </>
            )}
            {readMinutes ? (
              <>
                <span className="text-gray-300" aria-hidden="true">·</span>
                <span className="text-gray-500">
                  {isHindi
                    ? `${readMinutes} मिनट`
                    : `${readMinutes} min read`}
                </span>
              </>
            ) : null}
          </div>
          <div className="ml-auto shrink-0">
            <ShareButton
              url={articlePath(article.slug)}
              title={plainTitle}
              variant="full"
            />
          </div>
        </div>
        <div className="mt-2 flex justify-end">
          <PreferredSourceButton theme="light" lang={isHindi ? "hi" : "en"} />
        </div>
      </header>

      <CorrectionNotice corrections={article.corrections} />

      {isDealArticle(article) && (
        <DealDisclosure language={article.language} />
      )}

      {/* MEDIA RENDERER */}
      {(() => {
        // Build media list: prefer mediaItems, fallback to single mediaUrl
        const items: MediaItem[] = [];
        if (article.mediaItems && Array.isArray(article.mediaItems) && article.mediaItems.length > 0) {
          items.push(...article.mediaItems);
        } else if (article.mediaUrl) {
          items.push({ url: article.mediaUrl, type: (article.mediaType as "image" | "video") || "image" });
        }

        if (items.length === 0) {
          return (
            <p className="text-gray-500 italic my-6">
              {isHindi ? "कोई मीडिया शामिल नहीं है." : "No media included."}
            </p>
          );
        }

        if (items.length === 1) {
          const item = items[0];
          return (
            <figure className="mt-6 mb-6">
              {item.type === "video" ? (
                <video
                  src={item.url}
                  controls
                  className="w-full max-h-[500px] rounded-lg bg-gray-100"
                  onError={(e) => (e.currentTarget.style.display = "none")}
                />
              ) : (
                <ArticleLeadImage
                  src={item.url}
                  alt={plainAlt}
                  priority
                />
              )}
              {item.type === "image" && cap.text && (
                <figcaption className="mt-3 text-sm leading-relaxed text-gray-500">
                  {cap.text}
                </figcaption>
              )}
            </figure>
          );
        }

        // Multiple media: show a gallery grid
        return (
          <figure className="mt-6 mb-6">
            <div className="grid grid-cols-2 gap-3">
              {items.map((item, idx) => (
                <div key={idx} className={`story-frame rounded-lg ${idx === 0 && items.length % 2 !== 0 ? "col-span-2" : ""}`}>
                  {item.type === "video" ? (
                    <video
                      src={item.url}
                      controls
                      className="h-full w-full object-cover"
                      onError={(e) => (e.currentTarget.style.display = "none")}
                    />
                  ) : isOptimizableImageSrc(item.url) ? (
                    <Image
                      src={item.url}
                      alt={
                        idx === 0 && article.imageAltText
                          ? plainAlt
                          : `${plainTitle} - image ${idx + 1}`
                      }
                      fill
                      quality={70}
                      sizes={
                        idx === 0 && items.length % 2 !== 0
                          ? "(max-width: 768px) 100vw, 768px"
                          : "(max-width: 768px) 50vw, 384px"
                      }
                      className="object-cover"
                      {...(idx === 0
                        ? { priority: true }
                        : { loading: "lazy" as const })}
                    />
                  ) : (
                    <img
                      src={item.url}
                      width={1600}
                      height={900}
                      className="h-full w-full object-cover"
                      alt={
                        idx === 0 && article.imageAltText
                          ? plainAlt
                          : `${plainTitle} - image ${idx + 1}`
                      }
                      loading={idx === 0 ? "eager" : "lazy"}
                    />
                  )}
                </div>
              ))}
            </div>
            {cap.text && (
              <figcaption className="mt-3 text-sm leading-relaxed text-gray-500">
                {cap.text}
              </figcaption>
            )}
          </figure>
        );
      })()}

      <div className="article-body prose max-w-none text-gray-800">
        {ReactMarkdown ? (
          <ReactMarkdown
            rehypePlugins={[
              rehypeRaw,
              rehypeDecodeEntities,
              rehypeFigureGallery,
              rehypeAdSlots({ after: [3, 7] }),
              rehypeInstagramEmbed(),
              rehypeAppMidSlot({ enabled: Boolean(appCtaMid) }),
            ]}
            components={{
              p: ({ children }: any) => {
                let text = "";
                if (typeof children === "string") {
                  text = children;
                } else if (
                  Array.isArray(children) &&
                  children.length === 1 &&
                  typeof children[0] === "string"
                ) {
                  text = children[0];
                }

                if (text) {
                  // YouTube Regex
                  const ytMatch = text
                    .trim()
                    .match(
                      /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)(?:&\S*)?$/
                    );
                  if (ytMatch && ytMatch[1]) {
                    return (
                      <div className="my-6 aspect-video w-full">
                        <iframe
                          src={`https://www.youtube.com/embed/${ytMatch[1]}`}
                          title="YouTube video player"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full rounded-lg shadow-md"
                        ></iframe>
                      </div>
                    );
                  }

                  // Instagram bare URL fallback if rehype did not rewrite this node.
                  const ig = parseInstagramPermalink(text.trim());
                  if (ig) {
                    return (
                      <InstagramEmbedFacade
                        permalink={ig.url}
                        kind={ig.kind}
                        shortcode={ig.shortcode}
                      />
                    );
                  }
                }

                const paragraphClass = assignedLeadSummary
                  ? "mb-4 whitespace-pre-line leading-[1.75] md:text-[1.125rem]"
                  : "article-summary mb-4 whitespace-pre-line leading-[1.75] md:text-[1.125rem]";
                assignedLeadSummary = true;
                return <p className={paragraphClass}>{children}</p>;
              },
              h2: ({ children }: any) => (
                <h2 className="mb-3 mt-8 font-serif text-2xl font-bold leading-tight text-gray-900">
                  {children}
                </h2>
              ),
              // Auto-linked lone YouTube URLs still become iframes.
              // Instagram standalone URLs are rewritten to <instagram-embed> by rehype;
              // inline Instagram links stay as ordinary anchors.
              a: ({ href, rel, children }: any) => {
                const text = href || "";
                const ytMatch = text
                  .trim()
                  .match(
                    /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)(?:&\S*)?$/
                  );
                if (ytMatch && ytMatch[1]) {
                  return (
                    <div className="my-6 aspect-video w-full">
                      <iframe
                        src={`https://www.youtube.com/embed/${ytMatch[1]}`}
                        title="YouTube video player"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full rounded-lg shadow-md"
                      ></iframe>
                    </div>
                  );
                }

                return (
                  <a
                    href={href}
                    target="_blank"
                    rel={articleLinkRel(rel)}
                    className="text-blue-700 underline underline-offset-2 decoration-1 hover:decoration-2"
                  >
                    {children}
                  </a>
                );
              },
              "figure-gallery": ({ children, count }: any) => (
                <ArticleGallery count={count} language={article.language}>
                  {children}
                </ArticleGallery>
              ),
              "instagram-embed": ({ permalink, kind, shortcode }: any) => (
                <InstagramEmbedFacade
                  permalink={permalink}
                  kind={kind}
                  shortcode={shortcode}
                />
              ),
              "app-mid-slot": () =>
                appCtaMid ? <AppInstallCta cta={appCtaMid} placement="mid" /> : null,
              "ad-slot": ({ index }: any) => (
                <AdSlot
                  key={`${article.slug}-${index}`}
                  slot={
                    index === "1"
                      ? process.env.NEXT_PUBLIC_ADSENSE_SLOT_INARTICLE_1
                      : process.env.NEXT_PUBLIC_ADSENSE_SLOT_INARTICLE_2
                  }
                  name={`in-article-${index}`}
                />
              ),
            }}
          >
            {renderedBody}
          </ReactMarkdown>
        ) : (
          <pre>
            {decodeEntities(renderedBody)}
          </pre>
        )}
      </div>

      {(moreCityNews || civicUpdatesLink) && (
        <p className="mt-6 mb-4 leading-[1.75] md:text-[1.125rem] text-gray-800">
          {moreCityNews && (
            <a
              href={moreCityNews.href}
              className="text-blue-700 underline underline-offset-2 decoration-1 hover:decoration-2"
            >
              {moreCityNews.label}
            </a>
          )}
          {moreCityNews && civicUpdatesLink ? " " : null}
          {civicUpdatesLink && (
            <a
              href={civicUpdatesLink.href}
              className="text-blue-700 underline underline-offset-2 decoration-1 hover:decoration-2"
            >
              {civicUpdatesLink.label}
            </a>
          )}
        </p>
      )}


      {!newsroomByline && (
        <AuthorBox
          author={guestCard ? null : curatedAuthor}
          language={article.language}
          guestView={
            guestCard
              ? {
                  ...guestCard,
                  photoUrl: guestPhoto,
                  photoAlt: curatedAuthor?.photoAlt || guestCard.name,
                  moreFromHref: authorPath,
                }
              : null
          }
          moreFromHref={
            curatedAuthor?.guest && (authorStats?.storyCount ?? 0) > 1
              ? authorPath
              : undefined
          }
          fallback={
            curatedAuthor || guestCard
              ? null
              : {
                  name: authorName,
                  href: authorPath,
                  storyCount: authorStats?.storyCount ?? null,
                  topCategory: authorStats?.topCategory ?? null,
                }
          }
        />
      )}

      {guestWithoutSources ? (
        <p className="mt-8 border-t border-gray-200 pt-5 text-sm text-gray-600">
          {isHindi
            ? "यह एक अतिथि लेख है. विचार लेखक के अपने हैं."
            : `This is a guest ${isOpinion ? "opinion piece" : "feature"}. The views are the ${
                guestCount > 1 ? "authors'" : "author's"
              } own.`}
        </p>
      ) : (
        (article.reportingBasis || visibleSources.length > 0) && (
          <section className="mt-8 pt-5 border-t border-gray-200 text-sm text-gray-600">
            <h2 className="text-base font-bold text-gray-900 mb-2">
              {isHindi ? "स्रोत और रिपोर्टिंग" : "Sources and reporting"}
            </h2>
            {article.reportingBasis && <p>{article.reportingBasis}</p>}
            {visibleSources.length > 0 && (
              <ul className="mt-3 list-disc space-y-2 pl-5">
                {visibleSources.map((source) => (
                  <li key={`${source.label}-${source.url}`}>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {source.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      )}

      <AdSlot
        slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_BELOW_ARTICLE}
        name="below-article"
        format="auto"
        layout={undefined}
        minHeight={280}
      />

      <LatestStories stories={latestArticles} heading="Latest" />

      {appCta && appCtaSlot === "before-related" && <AppInstallCta cta={appCta} />}

      {educationTopicLinks.length > 0 && (
        <nav aria-label="Related education topics" className="mt-8 text-sm leading-7 text-gray-700">
          <span className="mr-2 font-semibold">More on this education topic:</span>
          {educationTopicLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="mr-3 inline-block font-semibold text-red-700 underline underline-offset-2"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}

      {localTopicLinks.length > 0 && (
        <nav aria-label={isHindi ? "संबंधित स्थानीय समाचार" : "Related local topics"} className="mt-8 text-sm leading-7 text-gray-700">
          <span className="mr-2 font-semibold">{isHindi ? "ज़िले की और खबरें:" : "More local coverage:"}</span>
          {localTopicLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="mr-3 inline-block font-semibold text-red-700 underline underline-offset-2"
            >
              {link.label}
            </a>
          ))}
        </nav>
      )}

      {/* RELATED ARTICLES */}
      <RelatedArticles
        articles={relatedArticles}
        hubLinks={articleHubLinks(article)}
        heading={isHindi ? "संबंधित खबरें" : "Related Stories"}
        itemLang={isHindi ? "hi" : undefined}
        moreLink={
          priceHubLink
            ? { href: priceHubLink.path, label: priceHubLink.label }
            : null
        }
      />
      {appCta && appCtaSlot === "after-related" && <AppInstallCta cta={appCta} />}
      {appCta && (
        <MobileArticleAppBanner
          key={article.slug}
          lang={isHindi ? "hi" : "en"}
          playHref={mobileBannerPlayUrl({
            source: APP_UTM_SOURCE_STORY,
            medium: "banner",
            campaign: appCta.city === "generic" ? "india" : appCta.city,
            content: "mobile_article_banner",
          })}
          iosHref={mobileBannerStoreUrl({
            source: APP_UTM_SOURCE_STORY,
            medium: "banner",
            campaign: appCta.city === "generic" ? "india" : appCta.city,
            content: "mobile_article_banner",
            placement: "mobile_article_banner",
          })}
        />
      )}
    </article>
    </>
  );
};

export default ArticlePage;

export const getStaticProps: GetStaticProps = async ({ params }) => {
  const slug = String(params?.slug || "");
  const legacySlug = Object.entries(ARTICLE_SLUG_REDIRECTS).find(
    ([, canonicalSlug]) => canonicalSlug === slug
  )?.[0];

  const whereClause: any = { OR: [{ slug }] };
  if (legacySlug) whereClause.OR.push({ slug: legacySlug });

  const numericId = Number(slug);
  if (!isNaN(numericId)) whereClause.OR.push({ id: numericId });

  let article = null;
  let relatedArticles: any[] = [];
  let latestArticles: LatestStory[] = [];
  let authorStats: AuthorPublicationStats | null = null;

  try {
    article = await prisma.article.findFirst({
      where: whereClause,
    });

    // Older articles without a category still link to stories on the same topic.
    if (article && !article.category) {
      const terms = relatedSearchTerms(article.title);
      try {
        const legacyLanguage = article.language === "hi"
          ? { language: "hi" }
          : { NOT: { language: "hi" } };
        const relatedSelect = {
          id: true, slug: true, title: true, mediaUrl: true, createdAt: true,
          category: true, customAuthor: true, tags: true,
        } as const;
        const matching = terms.length
          ? await prisma.article.findMany({
              where: {
                AND: [
                  legacyLanguage,
                  { OR: terms.map((term) => ({ title: { contains: term, mode: "insensitive" as const } })) },
                ],
                id: { not: article.id },
              },
              select: relatedSelect,
              orderBy: { createdAt: "desc" },
              take: 30,
            })
          : [];
        let picked = rankRelatedStories(article, matching);
        if (picked.length < 6) {
          const recent = await prisma.article.findMany({
            where: { AND: [legacyLanguage], id: { not: article.id } },
            select: relatedSelect,
            orderBy: { createdAt: "desc" },
            take: 12,
          });
          picked = rankRelatedStories(article, picked.concat(recent));
        }
        relatedArticles = picked.map((item) => ({
          id: item.id,
          slug: item.slug,
          title: item.title,
          mediaUrl: item.mediaUrl,
          createdAt: item.createdAt,
          category: item.category,
          customAuthor: item.customAuthor,
        }));
      } catch (err) {
        console.error("Related stories for uncategorised article failed:", err);
      }
    }

    // Fetch related articles from the same category
    if (article && article.category) {
      const categoryList = article.category.split(",").map((c) => c.trim()).filter(Boolean);
      const latestRows = await prisma.article.findMany({
        where: {
          OR: categoryList.map((category) => ({
            category: { contains: category, mode: "insensitive" as const },
          })),
          ...(article.language === "hi" ? { language: "hi" } : { NOT: { language: "hi" } }),
          slug: { notIn: [article.slug, duplicateCanonicalSlug(article.slug), ...Object.keys(DUPLICATE_ARTICLE_CANONICALS)] },
        },
        select: { slug: true, title: true, createdAt: true },
        orderBy: [{ createdAt: "desc" }, { slug: "asc" }],
        take: 5,
      });
      latestArticles = latestStories(latestRows, article.slug).map(({ slug, title }) => ({ slug, title }));
      const relatedSelect = {
        id: true,
        slug: true,
        title: true,
        mediaUrl: true,
        createdAt: true,
        category: true,
        customAuthor: true,
        tags: true,
      } as const;
      const relatedLanguage = article.language === "hi"
        ? { language: "hi" }
        : { NOT: { language: "hi" } };
      const categoryFilter = (categories: string[]) => ({
        OR: categories.map((cat) => ({
          category: { contains: cat, mode: "insensitive" as const },
        })),
      });
      const searchTerms = relatedSearchTerms(article.title);
      const [recentRelated, matchingRelated] = await Promise.all([
        prisma.article.findMany({
          where: {
            AND: [categoryFilter(specificRelatedCategories(article.category)), relatedLanguage],
            id: { not: article.id },
          },
          select: relatedSelect,
          orderBy: { createdAt: "desc" },
          take: 60,
        }),
        searchTerms.length
          ? prisma.article.findMany({
              where: {
                AND: [
                  categoryFilter(categoryList),
                  relatedLanguage,
                  {
                    OR: searchTerms.map((term) => ({
                      title: { contains: term, mode: "insensitive" as const },
                    })),
                  },
                ],
                id: { not: article.id },
              },
              select: relatedSelect,
              orderBy: { createdAt: "desc" },
              take: 30,
            }).catch((err) => {
              console.error("Related topic query failed:", err);
              return [];
            })
          : Promise.resolve([]),
      ]);
      const relatedPool = recentRelated.concat(matchingRelated);
      const rankedRelated = rankRelatedStories(article, relatedPool);
      if (rankedRelated.length < 6) {
        const fallbackRelated = await prisma.article.findMany({
          where: {
            AND: [categoryFilter(categoryList), relatedLanguage],
            id: { not: article.id },
          },
          select: relatedSelect,
          orderBy: { createdAt: "desc" },
          take: 12,
        });
        rankedRelated.push(...rankRelatedStories(
          article,
          fallbackRelated.filter((item) => !rankedRelated.some((picked) => picked.id === item.id)),
          6 - rankedRelated.length
        ));
      }
      relatedArticles = rankedRelated.map((item) => ({
        id: item.id,
        slug: item.slug,
        title: item.title,
        mediaUrl: item.mediaUrl,
        createdAt: item.createdAt,
        category: item.category,
        customAuthor: item.customAuthor,
      }));
    }
  } catch (err) {
    console.error("DB ERROR:", err);
    throw err;
  }

  if (article?.customAuthor) {
    const statsName = canonicalAuthorName(article.customAuthor);
    const curatedForStats = statsName ? getAuthorBox(statsName) : null;
    if (
      statsName &&
      !isNewsroomByline(statsName) &&
      (!curatedForStats || curatedForStats.guest)
    ) {
      try {
        authorStats = await getAuthorPublicationStats(
          statsName,
          article.language
        );
      } catch (err) {
        console.error("Author stats query failed:", err);
      }
    }
  }

  if (!article) {
    try {
      const redirectSlug = await findArticleRedirectSlug(slug);
      if (redirectSlug) {
        return {
          redirect: {
            destination: `/articles/${redirectSlug}`,
            permanent: true,
          },
        };
      }
    } catch (err) {
      console.error("Legacy article slug lookup failed:", err);
    }
    return {
      notFound: true,
      revalidate: 3600,
    };
  }

  let authorRecord: { bio: string | null; imageUrl: string | null } | null = null;
  if (article?.customAuthor && !isNewsroomByline(article.customAuthor)) {
    const canonical = canonicalAuthorName(article.customAuthor);
    const slugs = Array.from(
      new Set(
        [authorSlug(canonical), authorSlug(publicAuthorName(canonical))].filter(
          Boolean
        )
      )
    );
    if (slugs.length > 0) {
      try {
        authorRecord = await prisma.authorProfile.findFirst({
          where: { slug: { in: slugs } },
          select: { bio: true, imageUrl: true },
        });
      } catch (err) {
        console.error("Author profile lookup failed:", err);
      }
    }
  }

  let translationArticles: {
    slug: string;
    language: string | null;
    published: boolean;
  }[] | null = null;
  try {
    const rows = await prisma.article.findMany({
      where: { slug: { in: translationCandidateSlugs(article.slug) } },
      select: { slug: true, language: true },
    });
    translationArticles = rows.map((row) => ({
      slug: row.slug,
      language: row.language,
      published: true,
    }));
  } catch (err) {
    console.error("Translation pair lookup failed:", err);
  }

  const bodyContent: string | null = null;

  let educationTopicLinks: { href: string; label: string }[] = [];
  if (
    article.language !== "hi" &&
    String(article.category || "").split(",").some((c) => c.trim().toLowerCase() === "education")
  ) {
    try {
      const topics = await import("@/lib/educationTopics");
      const candidates = topics.EDUCATION_TOPICS.filter((topic) => topics.matchesEducationTopic(topic, article!));
      if (candidates.length) {
        const hub = await import("@/lib/educationTopicHub");
        const counts = topics.educationTopicCounts(await hub.loadEducationTopicRows());
        educationTopicLinks = candidates
          .filter((topic) => topics.educationTopicIsIndexable(counts[topic.slug] || 0))
          .slice(0, 3)
          .map((topic) => ({ href: "/education/" + topic.slug, label: topic.name + " news" }));
      }
    } catch (err) {
      console.error("Education topic links failed:", err);
    }
  }

  let localTopicLinks: { href: string; label: string }[] = [];
  try {
    if (article.language === "hi") {
      const districts = await import("@/lib/purvanchal");
      const matched = districts.purvanchalDistrictsForArticle(article);
      matched.sort((a, b) =>
        Number(article!.slug.startsWith(b + "-")) - Number(article!.slug.startsWith(a + "-"))
      );
      localTopicLinks = matched.slice(0, 2).flatMap((slug) => {
        const district = districts.PURVANCHAL_DISTRICTS.find((item) => item.slug === slug);
        return district ? [{ href: "/purvanchal-news/" + slug, label: district.nameHi + " समाचार" }] : [];
      });
    } else {
      const topics = await import("@/lib/topicHubs");
      localTopicLinks = topics.localTopicLinksForHeadline(article);
    }
  } catch (err) {
    console.error("Local topic links failed:", err);
  }

  const cityAnchors = articleCityAnchors(article);

  return {
    props: {
      article: JSON.parse(
        JSON.stringify({
          ...article,
          customAuthor: article.customAuthor
            ? canonicalAuthorName(article.customAuthor)
            : null,
          metaTitle: article.metaTitle
            ? stripForMeta(article.metaTitle, 110)
            : null,
        })
      ),
      htmlLang: article.language === "hi" ? "hi" : "en",
      relatedArticles: JSON.parse(
        JSON.stringify(
          relatedArticles.map((relatedArticle) => ({
            ...relatedArticle,
            customAuthor: relatedArticle.customAuthor
              ? canonicalAuthorName(relatedArticle.customAuthor)
              : null,
          }))
        )
      ),
      latestArticles,
      authorStats,
      authorRecord,
      bodyContent,
      translationArticles,
      educationTopicLinks,
      localTopicLinks,
      cityHubLink: cityAnchors.hub,
      civicUpdatesLink: cityAnchors.civic,
    },
    // Hourly regeneration.
    revalidate: 3600,
  };
};

export const getStaticPaths: GetStaticPaths = async () => {
  let paths: { params: { slug: string } }[] = [];
  try {
    // Pre-render the most recent 20 articles at build time
    const recentArticles = await prisma.article.findMany({
      select: { slug: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    paths = recentArticles.map((art) => ({
      params: { slug: art.slug },
    }));
  } catch (err) {
    console.error("Failed to fetch paths for pre-rendering:", err);
  }

  return {
    paths,
    fallback: "blocking",
  };
};
