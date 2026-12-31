export type ClientUploadResult = { url: string };

function usesR2ClientUploads(): boolean {
  return process.env.NEXT_PUBLIC_MEDIA_STORAGE === "r2";
}

/**
 * Browser upload helper. Vercel keeps the Blob client SDK. Cloudflare
 * posts the file to the existing handleUpload routes, which store it in R2.
 */
export async function uploadClientMedia(
  pathname: string,
  file: File,
  options: {
    handleUploadUrl: string;
    clientPayload?: string;
    contentType?: string;
    multipart?: boolean;
    onUploadProgress?: (event: { percentage: number }) => void;
  }
): Promise<ClientUploadResult> {
  if (!usesR2ClientUploads()) {
    const { upload } = await import("@vercel/blob/client");
    const blob = await upload(pathname, file, {
      access: "public",
      handleUploadUrl: options.handleUploadUrl,
      clientPayload: options.clientPayload,
      contentType: options.contentType || file.type,
      multipart: options.multipart,
      onUploadProgress: options.onUploadProgress,
    });
    return { url: blob.url };
  }

  options.onUploadProgress?.({ percentage: 5 });
  const body = new FormData();
  body.append("file", file);
  body.append("pathname", pathname);
  if (options.clientPayload) body.append("clientPayload", options.clientPayload);
  const response = await fetch(options.handleUploadUrl, { method: "POST", body });
  const payload = (await response.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };
  if (!response.ok || !payload.url) {
    throw new Error(payload.error || "Upload failed");
  }
  options.onUploadProgress?.({ percentage: 100 });
  return { url: payload.url };
}
