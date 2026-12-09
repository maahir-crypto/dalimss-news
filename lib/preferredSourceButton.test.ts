import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import PreferredSourceButton, { FAVORITES_URL } from "../components/PreferredSourceButton";

describe("Google favorites button", () => {
  it("uses the documented favorites deeplink for dalimss.news", () => {
    assert.equal(FAVORITES_URL, "https://www.google.com/preferences/favorites?q=dalimss.news");
  });

  for (const theme of ["light", "dark"] as const) {
    it(`renders the ${theme} English official graphic with a stable box and safe link`, () => {
      const markup = renderToStaticMarkup(
        React.createElement(PreferredSourceButton, { theme, lang: "en" })
      );
      const base = `google_favorites_add_source_${theme}`;

      assert.ok(markup.includes(`href="${FAVORITES_URL}"`));
      assert.ok(markup.includes('target="_blank"'));
      assert.ok(markup.includes('rel="noopener"'));
      assert.ok(markup.includes(`src="/favorites/${base}.png"`));
      assert.ok(markup.includes(`srcSet="/favorites/${base}@2x.png 2x"`));
      assert.ok(markup.includes('alt="Add source to favorites"'));
      assert.match(markup, /<a[^>]*style="[^"]*width:100%;max-width:293px;height:auto;aspect-ratio:293 \/ 55;flex-shrink:0;align-items:center;justify-content:center/);
      assert.ok(markup.includes('width="293" height="55"'));
      assert.ok(markup.includes('loading="lazy" decoding="async"'));
      assert.ok(markup.includes("object-fit:contain"));
      assert.doesNotMatch(markup, /<script|publisher\.(?:js|mjs)|preferences\/source/i);

      for (const suffix of ["", "@2x"]) {
        const png = readFileSync(new URL(`../public/favorites/${base}${suffix}.png`, import.meta.url));
        assert.equal(png.toString("hex", 0, 8), "89504e470d0a1a0a");
        assert.equal(png.readUInt32BE(16), suffix ? 585 : 293);
        assert.equal(png.readUInt32BE(20), suffix ? 110 : 55);
      }
    });

    it(`renders a Hindi text link in the ${theme} theme`, () => {
      const markup = renderToStaticMarkup(
        React.createElement(PreferredSourceButton, { theme, lang: "hi" })
      );
      assert.ok(markup.includes(`href="${FAVORITES_URL}"`));
      assert.ok(markup.includes('rel="noopener"'));
      assert.ok(markup.includes("Favorites"));
      assert.doesNotMatch(markup, /<img|<script|preferences\/source/i);
    });
  }
});
