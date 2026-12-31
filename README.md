# Dalimss News

Next.js Pages Router site for [dalimss.news](https://dalimss.news). Production still builds on Vercel with `npm run build`. A Cloudflare Workers port lives on this branch and is meant for a `workers.dev` preview until cutover.

## Local development

```bash
npm install
npm run dev
```

## Tests

```bash
npm test
```

## Cloudflare Workers preview

This port uses `@opennextjs/cloudflare` 1.15.1, the last adapter line that supports Next.js 14. vinext was not used: this app is Pages Router with ISR, middleware, and a large redirect table, and OpenNext runs the real `next build` output so those routes stay the same.

`@opennextjs/cloudflare` 1.16 and later require Next.js 15. Next was patched from 14.2.3 to 14.2.35 so the adapter peer range is satisfied. The Cloudflare build also points `jose` and `@panva/hkdf` at their Node CJS entries, because OpenNext 1.15 copies those files and then resolves the `workerd` export.

### Owner setup (do not skip)

Create these Cloudflare resources yourself. This repo does not create them.

Bindings and names:

- Worker name: `dalimss-news`
- R2 bucket `dalimss-news-media` bound as `MEDIA`
- R2 bucket `dalimss-news-opennext-cache` bound as `NEXT_INC_CACHE_R2_BUCKET`
- Durable Object `DOQueueHandler` bound as `NEXT_CACHE_DO_QUEUE` (created by the Worker migration on first deploy)
- Images binding `IMAGES` for `next/image`
- Service binding `WORKER_SELF_REFERENCE` pointing at `dalimss-news`
- Optional Hyperdrive binding `HYPERDRIVE` if `PRISMA_DRIVER=pg` or `hyperdrive`

Public media:

- Attach custom hostname `media.dalimss.news` to `dalimss-news-media`, or set `MEDIA_PUBLIC_BASE_URL` to the public R2 hostname you will use
- Existing article images stay on `*.public.blob.vercel-storage.com` until they are copied

Secrets and build vars (Wrangler secrets or dashboard, never commit values):

- `DATABASE_URL` Neon pooled URL
- `DIRECT_URL` Neon direct URL
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL` set to the preview URL for workers.dev, later `https://dalimss.news`
- `PIPELINE_SECRET`
- `BLOB_READ_WRITE_TOKEN` only while Vercel Blob is still the fallback
- Google and other NextAuth provider secrets already used on Vercel
- Razorpay, Mux, Firebase, IndexNow, and Clarity vars already used in production
- Optional `HYPERDRIVE_CONNECTION_STRING` when not reading the Hyperdrive binding at runtime
- `PRISMA_DRIVER=neon` (default in `wrangler.jsonc`) or `pg` / `hyperdrive`
- `MEDIA_STORAGE=r2`
- `NEXT_PUBLIC_MEDIA_STORAGE=r2`
- `MEDIA_PUBLIC_BASE_URL=https://media.dalimss.news`
- `SHARP_DISABLED=1` on the Worker
- `WORKERS_ENV=preview` on the workers.dev preview so IndexNow stays off

### Deploy a workers.dev preview

```bash
npm run build:cloudflare
npx wrangler deploy
```

The Worker is published at `https://dalimss-news.<account>.workers.dev`. Do not attach `dalimss.news` until the preview is checked.

`npm run build` remains the Vercel production build. It still runs `prisma db push` unless `SKIP_PRISMA_DB_PUSH=1`.

### Rollback

1. Keep the Vercel project live until DNS cutover.
2. If a Workers preview is bad, leave DNS on Vercel and roll the Worker back with `npx wrangler rollback` or by redeploying the previous Worker version.
3. After a later DNS cutover, point `dalimss.news` back to Vercel to restore the previous host. R2 objects and Neon data are not rolled back with the Worker.

### Known preview limits

- Sharp is disabled on the Worker. Featured uploads must already be 16:9. Vercel still cover-crops with sharp.
- Listing HTML cache tags that Vercel purged with `@vercel/functions` are a no-op on Workers. Freshness falls back to `s-maxage` and `res.revalidate`.
- A 100 MB multipart upload is buffered in the isolate. Stay under the 128 MB isolate memory limit.
