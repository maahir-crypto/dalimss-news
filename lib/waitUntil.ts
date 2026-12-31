/**
 * Keep background work alive after the response.
 * Cloudflare uses ctx.waitUntil. Vercel uses @vercel/functions.
 */
export function scheduleWaitUntil(task: Promise<unknown>): void {
  void (async () => {
    try {
      const { getCloudflareContext } = await import("@opennextjs/cloudflare");
      getCloudflareContext().ctx.waitUntil(task);
      return;
    } catch {
      // Not running inside a Cloudflare request.
    }
    try {
      const { waitUntil } = await import("@vercel/functions");
      waitUntil(task);
    } catch (error) {
      console.error("waitUntil unavailable:", error);
      await task;
    }
  })();
}
