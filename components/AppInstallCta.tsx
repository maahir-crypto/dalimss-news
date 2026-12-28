import React from "react";
import type { AppCta } from "@/lib/appCta";
import { APP_QR_PATH, APP_QR_SIZE } from "@/lib/appQrSvg";

/**
 * Dalimss News house box for the app. Plain text plus a Google Play and an
 * App Store link, no popup. Placed away from any ad slot.
 *
 * The height follows the content. Only a minimum height is reserved, so the
 * box never clips its text or buttons. `not-prose` keeps the article body's
 * prose paragraph margins and font sizes out of the mid-article box.
 */
const STORE_BUTTON =
  "inline-flex min-h-[44px] items-center gap-2 rounded-md bg-gray-900 px-4 py-2 text-sm font-semibold leading-tight text-white !no-underline hover:bg-gray-800";

function PlayIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="currentColor">
      <path d="M3.6 2.3c-.3.3-.5.8-.5 1.4v16.6c0 .6.2 1.1.5 1.4l.1.1 9.3-9.3v-.2L3.7 2.2l-.1.1z" />
      <path d="M16.1 15.6 13 12.5v-.2l3.1-3.1.1.1 3.7 2.1c1 .6 1 1.6 0 2.2l-3.8 2z" />
      <path d="m16.2 15.5-3.2-3.2-9.4 9.4c.3.4.9.4 1.5.1l11.1-6.3" />
      <path d="M16.2 8.5 5.1 2.2c-.6-.3-1.2-.3-1.5.1l9.4 9.4 3.2-3.2z" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="currentColor">
      <path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9-.7 0-1.8-.8-3-.8-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 7 1.2 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.8-2.2c.9-1.3 1.2-2.5 1.3-2.6-.1 0-2.5-1-2.5-3.9zM14.1 5.8c.6-.8 1.1-1.9 1-3-1 0-2.1.6-2.8 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.2-.5 2.8-1.3z" />
    </svg>
  );
}

function AppQrCode({ href, caption }: { href: string; caption: string }) {
  if (!APP_QR_PATH || APP_QR_SIZE <= 0) return null;
  return (
    <a
      href={href}
      rel="noopener"
      className="hidden shrink-0 flex-col items-center gap-1 md:flex"
      data-app-qr="site_qr"
    >
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${APP_QR_SIZE} ${APP_QR_SIZE}`}
        className="h-[88px] w-[88px] bg-white"
        shapeRendering="crispEdges"
      >
        <path d={APP_QR_PATH} fill="#111827" />
      </svg>
      <span className="max-w-[88px] text-center text-[11px] leading-tight text-gray-600">
        {caption}
      </span>
    </a>
  );
}

export default function AppInstallCta({
  cta,
  placement = "end",
}: {
  cta: AppCta;
  placement?: "end" | "mid";
}) {
  return (
    <aside
      aria-label={cta.label}
      data-app-cta={placement === "mid" ? "mid" : "inline"}
      lang={cta.lang === "hi" ? "hi" : undefined}
      className="not-prose my-8 clear-both box-border min-h-[140px] rounded-lg border border-gray-200 bg-gray-50 px-4 py-4 sm:px-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="m-0 !text-xs !leading-normal font-semibold uppercase tracking-wide text-gray-500">
            {cta.label}
          </p>
          <p className="m-0 mt-1 !text-base !leading-snug text-gray-900">{cta.text}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 sm:gap-3">
            {cta.jobsHref && cta.jobsLabel ? (
              <a
                href={cta.jobsHref}
                rel="noopener"
                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-red-700 hover:text-red-800"
                data-app-jobs="local-jobs"
              >
                {cta.jobsLabel}
              </a>
            ) : (
              <a
                href={cta.openHref}
                rel="noopener"
                className="inline-flex min-h-[44px] items-center text-sm font-semibold text-red-700 hover:text-red-800"
                data-app-open="get"
              >
                {cta.openLabel}
              </a>
            )}
            <a href={cta.href} rel="noopener" className={STORE_BUTTON} data-app-store="google-play">
              <PlayIcon />
              <span>{cta.button}</span>
            </a>
            <a href={cta.iosHref} rel="noopener" className={STORE_BUTTON} data-app-store="app-store">
              <AppleIcon />
              <span>{cta.iosButton}</span>
            </a>
          </div>
        </div>
        <AppQrCode href={cta.qrHref} caption={cta.qrCaption} />
      </div>
    </aside>
  );
}
