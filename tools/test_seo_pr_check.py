#!/usr/bin/env python3
"""Unit tests for tools/seo_pr_check.py. Standard library only."""

from __future__ import annotations

import json
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import seo_pr_check as seo  # noqa: E402


def page_html(
    *,
    title: str,
    description: str,
    canonical: str,
    h1: str,
    extra_headings: str = "<h2>Section</h2><h3>Story</h3>",
    robots: str = "index, follow",
    og_image: str = "https://dalimss.news/logo.png",
    twitter_image: str | None = "https://dalimss.news/logo.png",
    og_title: str | None = None,
    json_ld: object | None = None,
    article_hrefs: tuple[str, ...] = (),
) -> str:
    twitter = (
        '<meta name="twitter:image" content="%s" />' % twitter_image
        if twitter_image
        else ""
    )
    links = "".join('<a href="%s">story</a>' % href for href in article_hrefs)
    ld = ""
    if json_ld is not None:
        ld = '<script type="application/ld+json">%s</script>' % json.dumps(json_ld)
    return """<!doctype html>
<html>
<head>
<title>%s</title>
<meta name="description" content="%s" />
<link rel="canonical" href="%s" />
<meta name="robots" content="%s" />
<meta property="og:title" content="%s" />
<meta property="og:image" content="%s" />
%s
%s
</head>
<body>
<h1>%s</h1>
%s
%s
</body>
</html>
""" % (
        title,
        description,
        canonical,
        robots,
        og_title or title,
        og_image,
        twitter,
        ld,
        h1,
        extra_headings,
        links,
    )


class TitleTruncationTests(unittest.TestCase):
    def test_hindi_mid_phrase_cut(self) -> None:
        title = "बलिया में 26 दिसंबर को कोहरे का नारंगी अलर्ट, 27 को पीली"
        headline = (
            "बलिया में 26 दिसंबर को कोहरे का नारंगी अलर्ट, 27 को पीली चेतावनी, "
            "सफर से पहले देखें अपडेट"
        )
        self.assertTrue(seo.title_truncates_mid_phrase(title, headline))

    def test_english_mid_phrase_cut(self) -> None:
        title = "27 lakh mantra recitations mark Gayatri ritual at Varanasi"
        headline = (
            "27 lakh mantra recitations mark Gayatri ritual at Varanasi’s Bulanala temple"
        )
        self.assertTrue(seo.title_truncates_mid_phrase(title, headline))

    def test_complete_short_title_is_allowed(self) -> None:
        title = "27 lakh mantra recitations mark Gayatri ritual"
        headline = (
            "27 lakh mantra recitations mark Gayatri ritual at Varanasi’s Bulanala temple"
        )
        self.assertFalse(seo.title_truncates_mid_phrase(title, headline))

    def test_complete_clause_is_allowed(self) -> None:
        title = "बलिया में 26 दिसंबर को कोहरे का नारंगी अलर्ट"
        headline = (
            "बलिया में 26 दिसंबर को कोहरे का नारंगी अलर्ट, 27 को पीली चेतावनी"
        )
        self.assertFalse(seo.title_truncates_mid_phrase(title, headline))

    def test_matching_title_and_h1(self) -> None:
        headline = "Varanasi holds final National Lok Adalat of 2026"
        self.assertFalse(seo.title_truncates_mid_phrase(headline, headline))

    def test_brand_suffix_is_ignored(self) -> None:
        title = "Education News Today: CBSE, UP Board and Exam News | Dalimss Education"
        headline = "Education News Today: CBSE, UP Board, Exams and Results"
        self.assertFalse(seo.title_truncates_mid_phrase(title, headline))


class PageCheckTests(unittest.TestCase):
    def test_healthy_hub_passes(self) -> None:
        html = page_html(
            title="Varanasi News Today: Latest Banaras News | Dalimss News",
            description="Varanasi news today in English from Dalimss News.",
            canonical="https://dalimss.news/varanasi-news",
            h1="Varanasi News Today: Latest Banaras News",
        )
        failures = seo.check_page(
            "/varanasi-news",
            200,
            html,
            "https://preview.example/varanasi-news",
            article=False,
        )
        self.assertEqual(failures, [])

    def test_preview_canonical_may_point_at_production(self) -> None:
        self.assertTrue(
            seo.canonical_matches(
                "https://dalimss-news-git-seo.vercel.app/hindi",
                "https://dalimss.news/hindi",
            )
        )

    def test_missing_twitter_image_fails(self) -> None:
        html = page_html(
            title="हिंदी समाचार: आज की ताजा हिंदी न्यूज़ | Dalimss News",
            description="पूर्वांचल और पूर्वी उत्तर प्रदेश की हिंदी खबरें.",
            canonical="https://dalimss.news/hindi",
            h1="हिंदी समाचार",
            twitter_image=None,
        )
        failures = seo.check_page(
            "/hindi", 200, html, "https://dalimss.news/hindi", article=False
        )
        self.assertTrue(any("twitter:image" in item for item in failures))

    def test_h1_to_h3_skip_fails_even_if_h2_came_first(self) -> None:
        html = page_html(
            title="Dalimss News | Varanasi, Gurugram, Tech and Auto News",
            description="Dalimss News covers Varanasi, Gurugram and India.",
            canonical="https://dalimss.news/",
            h1="Lead story headline for the homepage",
            extra_headings="<h3>Top story card</h3>",
        ).replace("<h1>", "<h2>Varanasi and Gurugram</h2><h1>", 1)
        failures = seo.check_page("/", 200, html, "https://dalimss.news/", article=False)
        self.assertTrue(any("H2" in item or "skip" in item for item in failures))

    def test_h1_to_h3_skip_fails(self) -> None:
        html = page_html(
            title="हिंदी समाचार: आज की ताजा हिंदी न्यूज़ | Dalimss News",
            description="पूर्वांचल और पूर्वी उत्तर प्रदेश की हिंदी खबरें.",
            canonical="https://dalimss.news/hindi",
            h1="हिंदी समाचार",
            extra_headings="<h3>Story card</h3>",
        )
        failures = seo.check_page(
            "/hindi", 200, html, "https://dalimss.news/hindi", article=False
        )
        self.assertTrue(any("H2" in item or "skip" in item for item in failures))

    def test_long_description_fails(self) -> None:
        html = page_html(
            title="Varanasi News Today: Latest Banaras News | Dalimss News",
            description="x" * 161,
            canonical="https://dalimss.news/varanasi-news",
            h1="Varanasi News Today",
        )
        failures = seo.check_page(
            "/varanasi-news",
            200,
            html,
            "https://dalimss.news/varanasi-news",
            article=False,
        )
        self.assertTrue(any("description" in item for item in failures))

    def test_noindex_fails_on_indexable_page(self) -> None:
        html = page_html(
            title="Dalimss News | Varanasi, Gurugram and India News",
            description="Dalimss News covers Varanasi, Gurugram and India.",
            canonical="https://dalimss.news/",
            h1="Dalimss News",
            robots="noindex, follow",
        )
        failures = seo.check_page("/", 200, html, "https://dalimss.news/", article=False)
        self.assertTrue(any("noindex" in item for item in failures))

    def test_article_requires_newsarticle_and_speakable(self) -> None:
        html = page_html(
            title="Gayatri ritual at Bulanala temple",
            description="Organisers held a Gayatri ritual in Varanasi.",
            canonical="https://dalimss.news/articles/example",
            h1="Gayatri ritual at Bulanala temple",
            json_ld={"@type": "WebPage", "name": "Example"},
        )
        failures = seo.check_page(
            "/articles/example",
            200,
            html,
            "https://dalimss.news/articles/example",
            article=True,
        )
        self.assertTrue(any("NewsArticle" in item for item in failures))
        self.assertTrue(any("SpeakableSpecification" in item for item in failures))

    def test_article_schema_passes(self) -> None:
        html = page_html(
            title="Gayatri ritual at Bulanala temple",
            description="Organisers held a Gayatri ritual in Varanasi.",
            canonical="https://dalimss.news/articles/example",
            h1="Gayatri ritual at Bulanala temple",
            json_ld={
                "@type": "NewsArticle",
                "speakable": {"@type": "SpeakableSpecification", "cssSelector": ["h1"]},
            },
        )
        failures = seo.check_page(
            "/articles/example",
            200,
            html,
            "https://dalimss.news/articles/example",
            article=True,
        )
        self.assertEqual(failures, [])

    def test_invalid_json_ld_fails(self) -> None:
        html = page_html(
            title="Gayatri ritual at Bulanala temple",
            description="Organisers held a Gayatri ritual in Varanasi.",
            canonical="https://dalimss.news/articles/example",
            h1="Gayatri ritual at Bulanala temple",
        ).replace(
            "</head>",
            '<script type="application/ld+json">{not json}</script></head>',
        )
        failures = seo.check_page(
            "/articles/example",
            200,
            html,
            "https://dalimss.news/articles/example",
            article=True,
        )
        self.assertTrue(any("JSON-LD" in item for item in failures))

    def test_truncated_article_title_fails(self) -> None:
        html = page_html(
            title="बलिया में 26 दिसंबर को कोहरे का नारंगी अलर्ट, 27 को पीली",
            description="बलिया में कोहरे का अलर्ट.",
            canonical="https://dalimss.news/articles/ballia",
            h1="बलिया में 26 दिसंबर को कोहरे का नारंगी अलर्ट, 27 को पीली चेतावनी, सफर से पहले देखें अपडेट",
            og_title="बलिया में 26 दिसंबर को कोहरे का नारंगी अलर्ट, 27 को पीली चेतावनी, सफर से पहले देखें अपडेट",
            json_ld={
                "@type": "NewsArticle",
                "speakable": {"@type": "SpeakableSpecification"},
            },
        )
        failures = seo.check_page(
            "/articles/ballia",
            200,
            html,
            "https://dalimss.news/articles/ballia",
            article=True,
        )
        self.assertTrue(any("truncated" in item for item in failures))

    def test_discover_article_paths(self) -> None:
        html = page_html(
            title="हिंदी समाचार: आज की ताजा हिंदी न्यूज़ | Dalimss News",
            description="पूर्वांचल की हिंदी खबरें.",
            canonical="https://dalimss.news/hindi",
            h1="हिंदी समाचार",
            article_hrefs=(
                "/articles/ballia-kohra-narangi-alert-26-december-peela-27",
                "/articles/varanasi-bulanala-mahadevi-kali-temple-gayatri-mahapurashcharan-dec25",
            ),
        )
        paths = seo.discover_article_paths({"/hindi": html}, limit=2)
        self.assertEqual(
            paths,
            [
                "/articles/ballia-kohra-narangi-alert-26-december-peela-27",
                "/articles/varanasi-bulanala-mahadevi-kali-temple-gayatri-mahapurashcharan-dec25",
            ],
        )

    def test_empty_body_fails(self) -> None:
        failures = seo.check_page("/", 200, "   ", "https://dalimss.news/", article=False)
        self.assertEqual(failures, ["empty body"])

    def test_non_200_fails(self) -> None:
        failures = seo.check_page("/", 404, "<html></html>", "https://dalimss.news/", article=False)
        self.assertEqual(failures, ["HTTP 404"])


if __name__ == "__main__":
    unittest.main()
