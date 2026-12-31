import type { NextApiRequest, NextApiResponse } from "next";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]";
import { putMedia } from "@/lib/mediaStorage";
import { formFile, formText, readFormData } from "@/lib/readFormData";

export const config = {
  api: {
    bodyParser: false,
    responseLimit: false,
  },
};

const MAX_FILE_BYTES = 500 * 1024 * 1024;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const session = await getServerSession(req, res, authOptions);
  if (!session || !session.user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const isAdmin =
    (session.user as { role?: string }).role === "admin" ||
    (session.user as { role?: string }).role === "editor" ||
    session.user.email === "admin@dalimss.com" ||
    session.user.email === "sushantgaurav@dalimss.com" ||
    session.user.email === "dalimsssushant@gmail.com";

  if (!isAdmin) {
    return res.status(403).json({ error: "Forbidden" });
  }

  let form: FormData;
  try {
    form = await readFormData(req, MAX_FILE_BYTES);
  } catch (err: unknown) {
    const error = err as { code?: string; message?: string };
    console.error("Upload parse error:", err);
    if (error.code === "LIMIT_FILE_SIZE" || error.message?.includes("maxFileSize")) {
      return res.status(400).json({ error: "File too large. Maximum size is 500MB." });
    }
    return res.status(500).json({ error: "Error parsing file: " + (error.message || "unknown") });
  }

  const file = formFile(form);
  if (!file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const folder = formText(form, "folder") || "courses";

  try {
    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name?.split(".").pop() || "bin";
    const filename = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

    const stored = await putMedia(filename, fileBuffer, {
      contentType: file.type || undefined,
      cacheControlMaxAge: 31 * 24 * 60 * 60,
    });

    console.log("Admin upload success:", stored.url);

    return res.status(200).json({
      url: stored.url,
      pathname: stored.pathname,
      contentType: stored.contentType,
    });
  } catch (uploadErr: unknown) {
    const err = uploadErr as { message?: string };
    console.error("Admin media upload failed:", uploadErr);
    return res.status(500).json({
      error: err.message || "Upload failed",
    });
  }
}
