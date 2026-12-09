import React from "react";

interface PreferredSourceButtonProps {
  theme: "light" | "dark";
  lang: "en" | "hi";
}

// Google renamed Preferred Sources (Search) and Follows (Discover) to
// Favorites on 1 Dec 2026. A reader who adds a site to favorites sees more of
// it in Discover, Top Stories and AI answers. This uses Google's documented
// deeplink (no script) and, for English, Google's official "Add source to
// favorites" button graphic. Google ships no Hindi graphic, so Hindi pages get
// a plain Hindi text link to the same deeplink.
// Docs: https://developers.google.com/search/docs/appearance/favorites
export const FAVORITES_URL =
  "https://www.google.com/preferences/favorites?q=dalimss.news";

export default function PreferredSourceButton({
  theme,
  lang,
}: PreferredSourceButtonProps) {
  if (lang === "hi") {
    return (
      <a
        href={FAVORITES_URL}
        target="_blank"
        rel="noopener"
        className={
          theme === "dark"
            ? "text-sm font-medium text-gray-200 underline underline-offset-2 hover:text-white"
            : "text-sm font-medium text-gray-700 underline underline-offset-2 hover:text-gray-900"
        }
      >
        Google पर Dalimss News को Favorites में जोड़ें
      </a>
    );
  }

  const asset = `/favorites/google_favorites_add_source_${theme}`;

  return (
    <a
      href={FAVORITES_URL}
      target="_blank"
      rel="noopener"
      style={{
        display: "inline-flex",
        width: "100%",
        maxWidth: 293,
        height: "auto",
        aspectRatio: "293 / 55",
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <img
        src={`${asset}.png`}
        srcSet={`${asset}@2x.png 2x`}
        alt="Add source to favorites"
        width={293}
        height={55}
        loading="lazy"
        decoding="async"
        style={{ width: "100%", height: "100%", objectFit: "contain" }}
      />
    </a>
  );
}
