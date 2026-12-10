import React from "react";
import type { AppCta } from "@/lib/appCta";

/**
 * Dalimss News house box for the app. Plain text and one link, no popup.
 * Reserved height so nothing shifts. Placed away from any ad slot.
 */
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
      className="my-8 clear-both box-border h-[160px] overflow-hidden rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 md:h-[128px]"
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {cta.label}
      </p>
      <p className="mt-1 text-base leading-snug text-gray-900">{cta.text}</p>
      <p className="mt-2 text-base">
        <a
          href={cta.href}
          rel="noopener"
          className="font-semibold text-red-700 underline underline-offset-2"
        >
          {cta.button}
        </a>
      </p>
    </aside>
  );
}
