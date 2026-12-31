import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]";
import { FeaturedImageError, normalizeFeaturedImage } from "@/lib/featuredImage";
import { FEATURED_IMAGE_HEIGHT, FEATURED_IMAGE_WIDTH } from "@/lib/featuredImageSize";
import { putMedia } from "@/lib/mediaStorage";
import { formFile, formText, readFormData } from "@/lib/readFormData";

export const config = {
  api: {
    bodyParser: false,
    responseLimit: false,
  },
};

const MAX_FILE_BYTES = 100 * 1024 * 1024;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  let form: FormData;
  try {
    form = await readFormData(req, MAX_FILE_BYTES);
  } catch (err: unknown) {
    const error = err as { code?: string; message?: string };
    console.error("Upload parse error:", err);
    if (error.code === "LIMIT_FILE_SIZE" || error.message?.includes("maxFileSize")) {
      return res.status(400).json({ error: "File too large. Maximum size is 100MB." });
    }
    return res.status(500).json({ error: "Error parsing file: " + (error.message || "unknown") });
  }

  const file = formFile(form);
  if (!file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const featured = ["1", "true", "yes"].includes(formText(form, "featured").toLowerCase());
  const isImage = (file.type || "").startsWith("image/");

  try {
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    let uploadBuffer: Buffer = fileBuffer;
    let contentType = file.type || undefined;
    let ext = file.name?.split(".").pop() || "bin";
    let imageWarnings: string[] = [];

    // Story featured images are cover-cropped here. Web-story uploads omit
    // the flag and keep their original frame.
    if (featured && isImage) {
      try {
        const normalized = await normalizeFeaturedImage(fileBuffer);
        uploadBuffer = normalized.buffer;
        if (process.env.SHARP_DISABLED === "1") {
          contentType = file.type || "image/jpeg";
          ext = file.name?.split(".").pop() || "jpg";
        } else {
          contentType = "image/jpeg";
          ext = "jpg";
        }
        imageWarnings = normalized.warnings;
      } catch (error) {
        const message = error instanceof FeaturedImageError
          ? error.message
          : "Could not prepare the featured image";
        return res.status(400).json({ error: message });
      }
    }

    const filename = `dalimss-news/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

    const stored = await putMedia(filename, uploadBuffer, {
      contentType,
      cacheControlMaxAge: 31 * 24 * 60 * 60,
    });

    console.log("Upload success:", stored.url);
    return res.status(200).json({
      url: stored.url,
      ...(featured && isImage
        ? {
            imageWarnings,
            width: FEATURED_IMAGE_WIDTH,
            height: FEATURED_IMAGE_HEIGHT,
          }
        : {}),
    });
  } catch (uploadErr: unknown) {
    const err = uploadErr as { message?: string };
    console.error("Media upload failed:", uploadErr);

    let errorMessage = "Upload failed";
    if (err.message?.includes("File size too large")) {
      errorMessage = "Video file is too large. Try compressing it or use a shorter clip.";
    } else if (err.message?.includes("Invalid")) {
      errorMessage = "Invalid file format. Please use MP4, MOV, or common image formats.";
    } else if (err.message) {
      errorMessage = err.message;
    }

    return res.status(500).json({ error: errorMessage });
  }
}
