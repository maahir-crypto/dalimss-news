import type { NextApiRequest, NextApiResponse } from "next";
import { put } from "@vercel/blob";
import formidable from "formidable";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]";
import fs from "fs";
import { FeaturedImageError, normalizeFeaturedImage } from "@/lib/featuredImage";
import { FEATURED_IMAGE_HEIGHT, FEATURED_IMAGE_WIDTH } from "@/lib/featuredImageSize";

export const config = {
  api: {
    bodyParser: false,
    responseLimit: false,
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // Increase max file size to 100MB for videos
  const form = formidable({ 
    multiples: false,
    maxFileSize: 100 * 1024 * 1024, // 100MB
  });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error("❌ Upload parse error:", err);
      if (err.code === 'LIMIT_FILE_SIZE' || err.message?.includes('maxFileSize')) {
        return res.status(400).json({ error: "File too large. Maximum size is 100MB." });
      }
      return res.status(500).json({ error: "Error parsing file: " + err.message });
    }

    const uploaded = files.file;
    if (!uploaded) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const file = Array.isArray(uploaded) ? uploaded[0] : uploaded;
    const featuredField = Array.isArray(fields.featured) ? fields.featured[0] : fields.featured;
    const featured = ["1", "true", "yes"].includes(String(featuredField || "").toLowerCase());
    const isImage = (file.mimetype || "").startsWith("image/");

    try {
      // Read the file into a buffer
      const fileBuffer = fs.readFileSync(file.filepath);
      let uploadBuffer: Buffer = fileBuffer;
      let contentType = file.mimetype || undefined;
      let ext = file.originalFilename?.split('.').pop() || 'bin';
      let imageWarnings: string[] = [];

      // Story featured images are cover-cropped here. Web-story uploads omit
      // the flag and keep their original frame.
      if (featured && isImage) {
        try {
          const normalized = await normalizeFeaturedImage(fileBuffer);
          uploadBuffer = normalized.buffer;
          contentType = "image/jpeg";
          ext = "jpg";
          imageWarnings = normalized.warnings;
        } catch (error) {
          const message = error instanceof FeaturedImageError
            ? error.message
            : "Could not prepare the featured image";
          return res.status(400).json({ error: message });
        }
      }

      // Generate a unique filename
      const filename = `dalimss-news/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

      // Upload to Vercel Blob
      const blob = await put(filename, uploadBuffer, {
        access: 'public',
        contentType,
        cacheControlMaxAge: 31 * 24 * 60 * 60,
      });

      console.log("✅ Upload success:", blob.url);
      return res.status(200).json({
        url: blob.url,
        ...(featured && isImage
          ? {
              imageWarnings,
              width: FEATURED_IMAGE_WIDTH,
              height: FEATURED_IMAGE_HEIGHT,
            }
          : {}),
      });
    } catch (uploadErr: any) {
      console.error("❌ Vercel Blob upload failed:", uploadErr);
      
      // Return more specific error messages
      let errorMessage = "Upload failed";
      if (uploadErr.message?.includes("File size too large")) {
        errorMessage = "Video file is too large. Try compressing it or use a shorter clip.";
      } else if (uploadErr.message?.includes("Invalid")) {
        errorMessage = "Invalid file format. Please use MP4, MOV, or common image formats.";
      } else {
        errorMessage = uploadErr.message || "Upload failed";
      }
      
      return res.status(500).json({ error: errorMessage });
    }
  });
}
