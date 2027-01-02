import { readTimeMinutes } from "@/lib/readTime";
import type { NextApiRequest, NextApiResponse } from "next";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]";
import { hasPipelineBearer } from "@/lib/pipelineBearer";

import { categoryValueWhere, getCategoryBySlug, getCategoryByDbValue } from "@/lib/categories";
import { indexNowUrlsForArticle, notifyIndexNow } from "@/lib/indexnow";
import { notifyWebSub } from "@/lib/websub";
import { revalidateArticlePaths } from "@/lib/revalidate";
import { createUniqueArticleSlug } from "@/lib/articleSlugs";
import { findRepeatArticle } from "@/lib/findRepeatArticle";
import {
  findSameEventArticle,
  sameEventWarning,
  wantsSameEventOverride,
} from "@/lib/findSameEventArticle";
import { normalizeArticleSources } from "@/lib/articleSources";
import { englishArticleWhere } from "@/lib/articleLanguage";
import {
  articleCreateFailureResponse,
  logArticleCreateError,
} from "@/lib/createArticleError";
import { listingSlugNotIn } from "@/lib/listingExclusions";
import { guestAuthorWriteData } from "@/lib/guestAuthor";
import { canonicalAuthorName, stripForMeta } from "@/lib/seo";
import { FeaturedImageError, normalizeLeadMedia } from "@/lib/featuredImage";
import { Prisma } from "@prisma/client";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // ----------- CREATE ARTICLE (POST) -----------
  if (req.method === "POST") {
    // A valid PIPELINE_SECRET bearer token acts as an admin-equivalent caller
    // (newsroom poster and desk scripts). Otherwise the session rules apply.
    const bearerAdmin = hasPipelineBearer(req);
    const session = bearerAdmin ? null : await getServerSession(req, res, authOptions);

    if (!bearerAdmin && (!session || !session.user)) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { role, email } = session?.user ?? { role: "admin", email: "" };
    const isAdminCaller =
      role === "admin" ||
      email === "admin@dalimss.com" ||
      email === "sushantgaurav@dalimss.com" ||
      email === "dalimsssushant@gmail.com";
    const isAuthorized = isAdminCaller || role === "editor";

    if (!isAuthorized) {
       return res.status(403).json({ error: "Forbidden: Admins or Editors only" });
    }

    const { title, content, mediaUrl, mediaType, mediaItems, category, customAuthor, metaTitle, metaDescription, focusKeyword, tags, imageAltText, imageCaption, slug, sourceUrl, sourceUrls, reportingBasis, language } = req.body;

    if (!title || title.trim().length < 3) {
      return res.status(400).json({ error: "Title is required" });
    }

    if (!content || content.trim().length < 10) {
      return res.status(400).json({ error: "Content is too short" });
    }

    const byline = canonicalAuthorName(String(customAuthor || ""));
    if (byline.length < 2 || /\b(admin|ai|bot|automation)\b/i.test(byline)) {
      return res.status(400).json({
        error: "An accountable public byline is required; administrative or automated bylines are not accepted",
      });
    }

    const cleanMetaDescription = stripForMeta(metaDescription || "", 160);
    const cleanMetaTitle = stripForMeta(metaTitle || title, 110);
    if (cleanMetaDescription.length < 50) {
      return res.status(400).json({
        error: "A plain-language editorial summary of at least 50 characters is required",
      });
    }

    if (mediaType !== "video" && !String(imageAltText || "").trim()) {
      return res.status(400).json({
        error: "Descriptive image alt text is required for the lead image",
      });
    }
    if (mediaType !== "video" && !String(imageCaption || "").trim()) {
      return res.status(400).json({
        error: "A factual caption is required for the lead image",
      });
    }

    if (!reportingBasis || reportingBasis.trim().length < 30) {
      return res.status(400).json({
        error:
          "A specific reporting basis is required (official document, interview, on-ground reporting, data or named statement).",
      });
    }

    if (!["en", "hi"].includes(language)) {
      return res.status(400).json({ error: "Article language must be English or Hindi" });
    }
    if (
      sourceUrl &&
      normalizeArticleSources([{ label: "Primary source", url: sourceUrl }])
        .length === 0
    ) {
      return res.status(400).json({ error: "Primary source URL is invalid" });
    }

    try {
      // A repeat post returns the existing article instead of a "-2" copy.
      const repeat = await findRepeatArticle({ title, content, slug });
      if (repeat) {
        return res.status(200).json({ ...repeat, duplicate: true });
      }
      // A same-event rewrite from the last 72 hours gets a warning naming the
      // existing story. A real follow-up can pass allowSameEvent: true.
      if (!wantsSameEventOverride(req.body)) {
        const sameEvent = await findSameEventArticle({ title, content, category: category });
        if (sameEvent) {
          return res.status(409).json(sameEventWarning(sameEvent));
        }
      }
      const finalSlug = await createUniqueArticleSlug(slug || title);
      const normalizedSources = normalizeArticleSources(sourceUrls);
      if (
        Array.isArray(sourceUrls) &&
        sourceUrls.length > 0 &&
        normalizedSources.length !== sourceUrls.length
      ) {
        return res.status(400).json({
          error: "Every source needs a descriptive label and a valid HTTP(S) URL",
        });
      }

      let lead;
      try {
        lead = await normalizeLeadMedia({ mediaUrl, mediaType, mediaItems });
      } catch (error) {
        if (error instanceof FeaturedImageError) {
          return res.status(400).json({ error: error.message });
        }
        throw error;
      }

      const article = await prisma.article.create({
        data: {
          title,
          content,
          slug: finalSlug,
          sourceUrl,
          sourceUrls: normalizedSources as unknown as Prisma.InputJsonValue,
          reportingBasis: reportingBasis.trim(),
          language,
          mediaUrl: lead.mediaUrl,
          mediaType: lead.mediaType,
          mediaItems: lead.mediaItems || undefined,
          imageWidth: lead.imageWidth,
          imageHeight: lead.imageHeight,
          category, // ✅ Added Category
          customAuthor: byline,
          ...guestAuthorWriteData(req.body),
          metaTitle: cleanMetaTitle,
          metaDescription: cleanMetaDescription,
          focusKeyword,
          tags,
          imageAltText: stripForMeta(imageAltText || "", 200),
          imageCaption: stripForMeta(imageCaption || "", 240),
          readTimeInMinutes: readTimeMinutes(content),
          authorId: session?.user?.id ?? null,
        },
      });

      try {
        notifyIndexNow(indexNowUrlsForArticle(article));
        notifyWebSub(article);
        await revalidateArticlePaths(res, article);
      } catch (postCreateError) {
        // The row is already committed. IndexNow and cache refresh must not
        // turn a successful insert into "Create failed".
        console.error("Article created but post-create refresh failed:", postCreateError);
      }

      return res.status(200).json({ ...article, imageWarnings: lead.imageWarnings });
    } catch (err) {
      logArticleCreateError(err);
      return res.status(500).json(articleCreateFailureResponse(err, isAdminCaller));
    }
  }

  // ----------- GET ALL ARTICLES -----------
  const { category, search, page, limit } = req.query;
  const where: any = {
    ...englishArticleWhere,
    slug: listingSlugNotIn(),
  };

  if (category) {
    const matchedCategory = getCategoryBySlug(String(category)) || getCategoryByDbValue(String(category));
    if (matchedCategory) {
      where.OR = categoryValueWhere(matchedCategory.dbValues);
    } else {
      where.category = {
        contains: String(category),
        mode: "insensitive" as const,
      };
    }
  }

  if (search) {
    where.OR = [
      { title: { contains: String(search), mode: 'insensitive' } }, 
      { content: { contains: String(search), mode: 'insensitive' } },
      { focusKeyword: { contains: String(search), mode: 'insensitive' } },
      { metaTitle: { contains: String(search), mode: 'insensitive' } },
      { metaDescription: { contains: String(search), mode: 'insensitive' } },
      { category: { contains: String(search), mode: 'insensitive' } },
      { customAuthor: { contains: String(search), mode: 'insensitive' } },
      { author: { name: { contains: String(search), mode: 'insensitive' } } },
    ];
  }

  // Pagination logic
  const pageInt = parseInt(page as string) || 1;
  const limitInt = parseInt(limit as string); 
  
  const queryOptions: any = {
    where,
    orderBy: [
      { createdAt: "desc" },
      { id: "desc" } // Tie-breaker for stable pagination
    ],
  };

  if (limitInt) {
    queryOptions.take = limitInt;
    queryOptions.skip = (pageInt - 1) * limitInt;
  }

  console.log(`Fetching articles: page=${pageInt}, limit=${limitInt}, skip=${queryOptions.skip}, take=${queryOptions.take}`);

  const articles = await prisma.article.findMany(queryOptions);

  return res.json(articles);
}
