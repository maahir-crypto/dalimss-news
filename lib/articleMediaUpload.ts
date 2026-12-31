import { uploadClientMedia } from "@/lib/clientMediaUpload";

export type ArticleMediaKind = "image" | "video";

function safeFilename(filename: string) {
  return filename
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || "media";
}

export async function uploadArticleMedia(
  file: File,
  kind: ArticleMediaKind,
  onProgress?: (percentage: number) => void
): Promise<{ url: string; imageWarnings: string[] }> {
  if (kind === "image") {
    onProgress?.(5);
    const body = new FormData();
    body.append("file", file);
    body.append("featured", "1");
    const response = await fetch("/api/articles/upload", { method: "POST", body });
    const payload = await response.json().catch(() => ({} as { error?: string; url?: string; imageWarnings?: string[] }));
    if (!response.ok || !payload.url) {
      throw new Error(payload.error || "Upload failed");
    }
    onProgress?.(100);
    return {
      url: payload.url,
      imageWarnings: Array.isArray(payload.imageWarnings) ? payload.imageWarnings : [],
    };
  }

  const blob = await uploadClientMedia(
    `dalimss-news/articles/${kind}/${Date.now()}-${safeFilename(file.name)}`,
    file,
    {
      handleUploadUrl: "/api/articles/blob-upload",
      clientPayload: JSON.stringify({ kind }),
      contentType: file.type,
      multipart: kind === "video",
      onUploadProgress: ({ percentage }) => onProgress?.(percentage),
    }
  );

  return { url: blob.url, imageWarnings: [] };
}
