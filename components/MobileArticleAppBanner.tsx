import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./MobileArticleAppBanner.module.css";

export const MOBILE_APP_BANNER_KEY = "dn-mobile-article-app-banner-dismissed-at";
export const MOBILE_APP_BANNER_TTL = 7 * 24 * 60 * 60 * 1000;

export function isBannerDismissed(value: string | null, now: number): boolean {
  if (!value) return false;
  const dismissedAt = Number(value);
  return Number.isFinite(dismissedAt) && dismissedAt > 0 && now - dismissedAt < MOBILE_APP_BANNER_TTL;
}

export function bannerPlatform(
  userAgent: string,
  maxTouchPoints = 0
): "android" | "ios-safari" | "ios" | "other" {
  const ios =
    /iPhone|iPad|iPod/i.test(userAgent) ||
    (/Macintosh/i.test(userAgent) && maxTouchPoints > 1);
  if (ios) {
    const otherBrowser =
      /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|Ddg\/|GSA\/|FBAN|FBAV|FB_IAB|Instagram|Line\/|Twitter|LinkedInApp|WhatsApp|YaBrowser|UCBrowser/i.test(
        userAgent
      );
    return !otherBrowser && /Safari\//i.test(userAgent) ? "ios-safari" : "ios";
  }
  if (/Android/i.test(userAgent)) return "android";
  return "other";
}

interface Props {
  playHref: string;
  iosHref: string;
  lang: "en" | "hi";
}

const FALLBACK_HREF =
  "/app?utm_source=dalimss_news&utm_medium=banner&utm_campaign=india_launch&utm_content=mobile_article_banner";

export default function MobileArticleAppBanner({ playHref, iosHref, lang }: Props) {
  const [href, setHref] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [hiddenNearAd, setHiddenNearAd] = useState(true);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 767px) and (min-height: 420px)");
    const platform = bannerPlatform(navigator.userAgent || "", navigator.maxTouchPoints || 0);
    const smartBanner = document.querySelector('meta[name="apple-itunes-app"]')?.getAttribute("content");
    if (platform === "ios-safari" && smartBanner?.includes("app-id=")) {
      setHref(null);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      let stored: string | null = null;
      try {
        stored = window.localStorage.getItem(MOBILE_APP_BANNER_KEY);
      } catch {
        // Keep the in-memory dismissal when storage is unavailable.
      }
      if (isBannerDismissed(stored, Date.now())) {
        setHref(null);
        setDismissed(true);
        return;
      }
      if (!mobile.matches || window.scrollY < 250) {
        setHref(null);
        return;
      }
      const viewportHeight = window.innerHeight;
      const top = viewportHeight - Math.min(64, viewportHeight * 0.15);
      let blocked = false;
      const obstacles = document.querySelectorAll(
        '[data-ad-name], ins.adsbygoogle, iframe[src*="googlesyndication"], iframe[id^="google_ads"], #google-anno-sa, [data-ad-status], [data-app-cta="inline"], footer'
      );
      obstacles.forEach((node) => {
        if (blocked) return;
        const rect = node.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        if (rect.bottom >= top - 48 && rect.top <= viewportHeight + 48) blocked = true;
      });
      setHiddenNearAd(blocked);
      setHref(platform === "android" ? playHref : platform === "ios" ? iosHref : FALLBACK_HREF);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("storage", schedule);
    // Auto ads can appear without a scroll event.
    const timer = window.setInterval(schedule, 1000);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.clearInterval(timer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("storage", schedule);
    };
  }, [playHref, iosHref]);

  if (!href || dismissed || typeof document === "undefined") return null;

  const dismiss = () => {
    try {
      window.localStorage.setItem(MOBILE_APP_BANNER_KEY, String(Date.now()));
    } catch {
      // Dismissal still applies to the current page.
    }
    setDismissed(true);
  };

  const hindi = lang === "hi";
  return createPortal(
    <aside
      aria-label={hindi ? "Dalimss News ऐप" : "Dalimss News app"}
      data-mobile-app-banner="true"
      className={styles.bar}
      hidden={hiddenNearAd}
      lang={hindi ? "hi" : "en"}
    >
      <a className={styles.link} href={href} rel="noopener">
        <span>{hindi ? "Dalimss News ऐप में तेज़ी से पढ़ें" : "Read faster in the Dalimss News app"}</span>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </a>
      <button
        type="button"
        className={styles.close}
        onClick={dismiss}
        aria-label={hindi ? "7 दिनों के लिए बंद करें" : "Dismiss for 7 days"}
      >
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </aside>,
    document.body
  );
}
