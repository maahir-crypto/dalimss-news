import type { NextApiRequest } from "next";

const DEFAULT_MAX_BYTES = 100 * 1024 * 1024;

/**
 * Parse a Pages Router multipart body with the Web Request formData() API.
 * Avoids formidable and the local filesystem, which Workers do not provide
 * in the same way as Node.
 */
export async function readFormData(
  req: NextApiRequest,
  maxBytes = DEFAULT_MAX_BYTES
): Promise<FormData> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buffer.length;
    if (total > maxBytes) {
      const error = new Error("File too large") as Error & { code?: string };
      error.code = "LIMIT_FILE_SIZE";
      throw error;
    }
    chunks.push(buffer);
  }

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === "string") headers.set(key, value);
    else if (Array.isArray(value)) headers.set(key, value.join(", "));
  }

  const request = new Request("http://localhost/upload", {
    method: req.method || "POST",
    headers,
    body: Buffer.concat(chunks),
  });
  return request.formData();
}

export function formFile(form: FormData, name = "file"): File | null {
  const value = form.get(name);
  return value instanceof File ? value : null;
}

export function formText(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}
