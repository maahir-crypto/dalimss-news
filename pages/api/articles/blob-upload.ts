import type { NextApiRequest, NextApiResponse } from "next";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]";
import { hasPipelineBearer } from "@/lib/pipelineBearer";
import { normalizeFeaturedImage } from "@/lib/featuredImage";
import { FEATURED_IMAGE_HEIGHT, FEATURED_IMAGE_WIDTH } from "@/lib/featuredImageSize";
import { putMedia, usesR2Media } from "@/lib/mediaStorage";
import { handleR2ClientUpload } from "@/lib/r2ClientUpload";

// 1 Jan 2027: on Cloudflare the default Next body parser consumed the multipart
// body, so readFormData saw an empty stream ("No initial boundary string").
// Read the raw stream instead, as pages/api/articles/upload.ts already does.
export const config = {
  api: {
    bodyParser: false,
  },
};

const EDITOR_EMAILS = new Set([
  "admin@dalimss.com",
  "sushantgaurav@dalimss.com",
  "dalimsssushant@gmail.com",
]);

const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

const VIDEO_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "video/mpeg",
  "video/x-msvideo",
  "video/x-m4v",
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  // A valid PIPELINE_SECRET bearer token acts as an admin-equivalent caller
  // (newsroom poster and desk scripts). Otherwise the session rules apply.
  const bearerAdmin = hasPipelineBearer(req);
  const session = bearerAdmin ? null : await getServerSession(req, res, authOptions);
  const role = session?.user?.role;
  const email = session?.user?.email || "";
  const isAuthorized =
    bearerAdmin ||
    role === "admin" || role === "editor" || EDITOR_EMAILS.has(email);

  if (!bearerAdmin && (!session?.user || !isAuthorized)) {
    return res.status(403).json({ error: "Editors only" });
  }
  const editorId = session?.user?.id || null;

  if (usesR2Media()) {
    try {
      await handleR2ClientUpload(req, res, {
        pathnamePrefix: "dalimss-news/articles/",
        maxBytes: 2 * 1024 * 1024 * 1024,
      });
    } catch (error) {
      console.error("Article R2 upload failed:", error);
      return res.status(400).json({
        error: error instanceof Error ? error.message : "Unable to upload",
      });
    }
    return;
  }

  try {
    const jsonResponse = await handleUpload({
      request: req,
      body: req.body as HandleUploadBody,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!pathname.startsWith("dalimss-news/articles/")) {
          throw new Error("Invalid upload destination");
        }

        const payload = clientPayload
          ? (JSON.parse(clientPayload) as { kind?: string })
          : {};
        const kind = payload.kind;
        if (kind !== "image" && kind !== "video") {
          throw new Error("Invalid media type");
        }

        return {
          allowedContentTypes: kind === "image" ? IMAGE_TYPES : VIDEO_TYPES,
          maximumSizeInBytes:
            kind === "image" ? 10 * 1024 * 1024 : 2 * 1024 * 1024 * 1024,
          addRandomSuffix: true,
          cacheControlMaxAge: 31 * 24 * 60 * 60,
          tokenPayload: JSON.stringify({
            kind,
            editorId,
          }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        let kind = "";
        try {
          kind = tokenPayload
            ? ((JSON.parse(tokenPayload) as { kind?: string }).kind || "")
            : "";
        } catch {
          kind = "";
        }
        if (kind !== "image") return;
        try {
          const response = await fetch(blob.url);
          if (!response.ok) return;
          const normalized = await normalizeFeaturedImage(
            Buffer.from(await response.arrayBuffer())
          );
          if (
            normalized.sourceWidth === FEATURED_IMAGE_WIDTH &&
            normalized.sourceHeight === FEATURED_IMAGE_HEIGHT &&
            !normalized.trimmed
          ) {
            return;
          }
          await putMedia(blob.pathname, normalized.buffer, {
            contentType: "image/jpeg",
            allowOverwrite: true,
            cacheControlMaxAge: 31 * 24 * 60 * 60,
          });
        } catch (error) {
          console.error("Featured image normalisation after upload failed:", error);
        }
      },
    });

    return res.status(200).json(jsonResponse);
  } catch (error) {
    console.error("Article Blob upload authorization failed:", error);
    return res.status(400).json({
      error:
        error instanceof Error ? error.message : "Unable to authorize upload",
    });
  }
}
