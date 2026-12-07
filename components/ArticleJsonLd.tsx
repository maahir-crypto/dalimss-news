// components/ArticleJsonLd.tsx
// Reusable article JSON-LD structured data component.
// Evergreen how-to guides use Article; news stories stay NewsArticle.

import React from "react";
import {
  SITE_URL,
  SITE_NAME,
  ORGANIZATION_ID,
  WEBSITE_ID,
  absoluteImageUrl,
  toISOWithTZ,
  stripForMeta,
  canonicalAuthorName,
  articleMetaDescription,
  isNewsroomByline,
} from "@/lib/seo";
import { normalizeArticleSources } from "@/lib/articleSources";
import { type AuthorBoxProfile } from "@/lib/authorBoxes";
import {
  buildArticleAuthorNode,
  isGuestAuthor,
  resolveGuestIdentity,
} from "@/lib/guestAuthor";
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
  authorUrl,
  authorProfile,
  authorImage,
  description: descriptionOverride,
  headline: headlineOverride,
}: ArticleJsonLdProps) {
  const url = `${SITE_URL}${articlePath(article.slug)}`;
  const imageUrl = absoluteImageUrl(article.mediaUrl);
  const authorName = canonicalAuthorName(
    article.customAuthor || "Dalimss News Desk"
  );
  const newsroomByline = isNewsroomByline(authorName);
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
  const guest =
    !newsroomByline &&
    isGuestAuthor({
      customAuthor: authorName,
      authorType: article.authorType,
      category: article.category,
      tags: article.tags,
      reportingBasis: article.reportingBasis,
      sourcesText,
      curatedGuest: Boolean(authorProfile?.guest),
      curatedStaff: Boolean(authorProfile && !authorProfile.guest),
    });
  const identity = resolveGuestIdentity({
    customAuthor: authorName,
    jobTitle: guest
      ? article.authorJobTitle || authorProfile?.jobTitle
      : undefined,
    organizationName: guest
      ? article.authorOrganization || authorProfile?.organizationName
      : undefined,
  });
  // Article rows do not store pixel size. 1200×675 matches the Open Graph
  // image dimensions already declared on article pages.
  const image = !imageUrl
    ? []
    : displayCaption.ai
      ? [
          {
            "@type": "ImageObject",
            url: imageUrl,
            width: 1200,
            height: 675,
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
            width: 1200,
            height: 675,
          },
        ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": articleSchemaType(article),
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
    datePublished: toISOWithTZ(publishedAt),
    dateModified: toISOWithTZ(modifiedAt),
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
    author: buildArticleAuthorNode({
      authorName,
      authorUrl,
      authorProfile,
      newsroomByline,
      guest,
      identity,
      imageUrl: authorImage,
    }),
    isPartOf: {
      "@id": WEBSITE_ID,
    },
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
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
      }}
    />
  );
}
