// components/ArticleJsonLd.tsx
// Reusable article JSON-LD structured data component.
// Evergreen how-to guides use Article; news stories stay NewsArticle.

import React from "react";
import {
  SITE_URL,
  SITE_NAME,
  ORGANIZATION_ID,
  WEBSITE_ID,
  toISOWithTZ,
  stripForMeta,
  articleMetaDescription,
} from "@/lib/seo";
import {
  articleShareImage,
  dalimssNewsEducationOrganization,
  educationSourceOrganization,
} from "@/lib/educationBrand";
import { isEducationPrimaryArticle } from "@/lib/educationPrimary";
import { normalizeArticleSources } from "@/lib/articleSources";
import { type AuthorBoxProfile } from "@/lib/authorBoxes";
import { articleAuthorView } from "@/lib/guestAuthor";
import { decodeEntities } from "@/lib/decodeEntities";
import { normalizeImageCaption } from "@/lib/imageCaption";
import { articlePath } from "@/lib/publicPaths";
import { articleSchemaType } from "@/lib/isEvergreenGuide";

interface ArticleJsonLdProps {
  article: {
    title: string;
    slug: string;
    content?: string | null;
    excerpt?: string;
    mediaUrl?: string | null;
    createdAt: string;
    publishedAt?: string | null;
    updatedAt?: string | null;
    customAuthor?: string | null;
    authorType?: string | null;
    authorJobTitle?: string | null;
    authorOrganization?: string | null;
    category?: string | null;
    sourceUrl?: string | null;
    sourceUrls?: unknown;
    reportingBasis?: string | null;
    metaTitle?: string | null;
    metaDescription?: string | null;
    tags?: string | null;
    language?: string | null;
    imageCaption?: string | null;
  };
  /** Accepted from older callers. The Person url is the clean author path. */
  authorUrl?: string;
  authorProfile?: AuthorBoxProfile | null;
  /** Headshot for a guest, when the author record has one. */
  authorImage?: string | null;
  description?: string;
  /** Resolved display headline (e.g. stale relative-day title). */
  headline?: string;
}

export function ArticleJsonLd({
  article,
  authorProfile,
  authorImage,
  description: descriptionOverride,
  headline: headlineOverride,
}: ArticleJsonLdProps) {
  const url = `${SITE_URL}${articlePath(article.slug)}`;
  const sources = normalizeArticleSources(article.sourceUrls);
  const citations = [
    ...sources.map((source) => source.url),
    ...(article.sourceUrl &&
    !sources.some((source) => source.url === article.sourceUrl)
      ? [article.sourceUrl]
      : []),
  ];

  const description = descriptionOverride ?? articleMetaDescription(article);
  const publishedAt = article.publishedAt || article.createdAt;
  const modifiedAt = article.updatedAt || publishedAt;
  const displayCaption = normalizeImageCaption(
    decodeEntities(article.imageCaption),
    {
      slug: article.slug,
      publishedAt: article.publishedAt ?? article.createdAt,
    }
  );
  const sourcesText = [
    article.reportingBasis,
    ...sources.map((source) => source.label),
  ]
    .filter(Boolean)
    .join("\n");
  const educationPrimary = isEducationPrimaryArticle({
    category: article.category,
    slug: article.slug,
    tags: article.tags,
    customAuthor: article.customAuthor,
    authorType: article.authorType,
    reportingBasis: article.reportingBasis,
    sourcesText,
  });
  const share = articleShareImage({
    mediaUrl: article.mediaUrl,
    category: article.category,
    slug: article.slug,
    educationPrimary,
  });
  const imageUrl = share.url;
  const educationSource = educationSourceOrganization(
    article.category,
    article.slug,
    educationPrimary
  );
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
    imageUrl: authorImage || authorProfile?.photoUrl,
    bio: authorProfile?.bio,
  });
  // Story art is the 1600×900 featured image. Education stories with no
  // image use the section share card instead of the site logo.
  const image = !imageUrl
    ? []
    : displayCaption.ai && !share.fallback
      ? [
          {
            "@type": "ImageObject",
            url: imageUrl,
            width: share.width,
            height: share.height,
            caption: displayCaption.text,
            description: "AI-generated illustration for Dalimss News.",
            creditText: "AI-generated illustration for Dalimss News",
            creator: {
              "@type": "Organization",
              "@id": ORGANIZATION_ID,
              name: SITE_NAME,
            },
          },
        ]
      : [
          {
            "@type": "ImageObject",
            url: imageUrl,
            width: share.width,
            height: share.height,
          },
        ];

  const schemaType = articleSchemaType(article);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": schemaType,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    headline: stripForMeta(
      headlineOverride || article.title || article.metaTitle || "",
      110
    ),
    description,
    image,
    url,
    datePublished: toISOWithTZ(publishedAt),
    dateModified: toISOWithTZ(
      new Date(modifiedAt).getTime() < new Date(publishedAt).getTime()
        ? publishedAt
        : modifiedAt
    ),
    inLanguage: article.language === "hi" ? "hi" : "en-IN",
    articleSection: article.category || "News",
    isAccessibleForFree: true,
    keywords: article.tags
      ? article.tags.split(",").map((tag) => tag.trim()).filter(Boolean)
      : undefined,
    citation:
      citations.length === 1
        ? citations[0]
        : citations.length > 1
        ? citations
        : undefined,
    author: authorView.schemaAuthor,
    isPartOf: {
      "@id": WEBSITE_ID,
    },
    publisher: {
      "@type": "NewsMediaOrganization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      url: SITE_URL + "/",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo-square.png`,
        width: 512,
        height: 512,
      },
    },
    ...(educationSource ? { sourceOrganization: educationSource } : {}),
    ...(schemaType === "NewsArticle"
      ? {
          speakable: {
            "@type": "SpeakableSpecification",
            cssSelector: ["h1", ".article-summary, article p:first-of-type"],
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {educationSource ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(dalimssNewsEducationOrganization()).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />
      ) : null}
    </>
  );
}
