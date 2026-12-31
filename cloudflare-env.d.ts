interface R2Bucket {
  put(
    key: string,
    value: ArrayBuffer | ArrayBufferView | string | Blob | ReadableStream,
    options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }
  ): Promise<unknown>;
  delete(keys: string | string[]): Promise<void>;
}

interface CloudflareEnv {
  MEDIA?: R2Bucket;
  ASSETS?: unknown;
  IMAGES?: unknown;
  WORKER_SELF_REFERENCE?: unknown;
  NEXT_INC_CACHE_R2_BUCKET?: R2Bucket;
  NEXT_CACHE_DO_QUEUE?: unknown;
  HYPERDRIVE?: { connectionString: string };
  MEDIA_STORAGE?: string;
  MEDIA_PUBLIC_BASE_URL?: string;
  PRISMA_DRIVER?: string;
  SHARP_DISABLED?: string;
  DATABASE_URL?: string;
  DIRECT_URL?: string;
}
