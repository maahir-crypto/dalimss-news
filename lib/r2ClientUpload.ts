import type { NextApiRequest, NextApiResponse } from "next";
import { putMedia } from "@/lib/mediaStorage";
import { formFile, formText, readFormData } from "@/lib/readFormData";

export async function handleR2ClientUpload(
  req: NextApiRequest,
  res: NextApiResponse,
  options: {
    pathnamePrefix: string;
    maxBytes: number;
  }
): Promise<void> {
  const contentType = String(req.headers["content-type"] || "");
  if (!contentType.includes("multipart/form-data")) {
    res.status(400).json({ error: "Expected a multipart upload" });
    return;
  }

  let form: FormData;
  try {
    form = await readFormData(req, options.maxBytes);
  } catch (err: unknown) {
    const error = err as { code?: string; message?: string };
    if (error.code === "LIMIT_FILE_SIZE") {
      res.status(400).json({ error: "File too large" });
      return;
    }
    res.status(500).json({ error: error.message || "Error parsing file" });
    return;
  }

  const file = formFile(form);
  const pathname = formText(form, "pathname");
  if (!file) {
    res.status(400).json({ error: "No file uploaded" });
    return;
  }
  if (!pathname.startsWith(options.pathnamePrefix)) {
    res.status(400).json({ error: "Invalid upload destination" });
    return;
  }

  const stored = await putMedia(pathname, Buffer.from(await file.arrayBuffer()), {
    contentType: file.type || undefined,
    addRandomSuffix: true,
    cacheControlMaxAge: 31 * 24 * 60 * 60,
  });
  res.status(200).json({ url: stored.url, pathname: stored.pathname });
}
