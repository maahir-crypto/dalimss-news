import Link from "next/link";
import {
  APP_CTA_BUTTON,
  APP_CTA_IOS_BUTTON,
  APP_CTA_LABEL,
  appCtaCopy,
  appPlayUrl,
  appStoreUrl,
  type AppCtaCity,
} from "@/lib/appCta";

export default function HubAppDownloads({
  city = "generic",
  lang = "en",
  placement,
  districtName,
}: {
  city?: AppCtaCity;
  lang?: "en" | "hi";
  placement: string;
  districtName?: string;
}) {
  const content = ("hub_" + placement).replace(/[^a-z0-9_]/gi, "_").toLowerCase();
  const tracking = { medium: "inline" as const, campaign: city, content };
  const button =
    "inline-flex min-h-[44px] items-center rounded-md border-2 border-red-700 px-4 py-2 text-sm font-semibold leading-tight text-red-700 !no-underline hover:bg-red-50";
  const copy = districtName && lang === "hi"
    ? districtName + " और पूरे पूर्वांचल की खबरें Dalimss News के फ्री ऐप में पढ़ें। Android और iPhone पर उपलब्ध।"
    : appCtaCopy(city, lang);

  return (
    <div
      className="my-8 border-y border-gray-200 py-5"
      data-hub-app-downloads={placement}
      lang={lang}
    >
      <h2 className="mb-2 font-serif text-xl font-bold text-gray-900">
        {APP_CTA_LABEL[lang]}
      </h2>
      <p className="m-0 text-base text-gray-800">{copy}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <a href={appPlayUrl(tracking)} rel="noopener" data-app-store="google-play" className={button}>
          {APP_CTA_BUTTON[lang]}
        </a>
        <a href={appStoreUrl({ ...tracking, placement: content })} rel="noopener" data-app-store="app-store" className={button}>
          {APP_CTA_IOS_BUTTON[lang]}
        </a>
        <Link href="/app" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-red-700 underline underline-offset-2">
          {lang === "hi" ? "ऐप के बारे में जानें" : "About the Dalimss News app"}
        </Link>
      </div>
    </div>
  );
}
