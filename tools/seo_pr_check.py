#!/usr/bin/env python3
"""Static HTTP SEO check for Dalimss News preview or production URLs.

Uses only the Python 3 standard library. Pass a base URL with --target or
TARGET_URL. The checker fetches representative routes, discovers article URLs
from the hubs, and reports missing titles, descriptions, canonicals, social
images, heading skips, robots issues, and truncated titles.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from html.parser import HTMLParser
from typing import Iterable


HUB_PATHS = (
    "/",
    "/varanasi-news",
    "/gurugram-news",
    "/category/education",
    "/hindi",
)

ARTICLE_HREF_RE = re.compile(r"""href=["'](/articles/[^"'#?]+)["']""", re.I)
TITLE_SUFFIXES = (
    " | Dalimss News Education",
    " | Dalimss Education",
    " | Dalimss News",
)
BRAND_HOSTS = {"dalimss.news", "www.dalimss.news"}
MIN_TITLE_LENGTH = 10
MAX_TITLE_LENGTH = 80
MAX_DESCRIPTION_LENGTH = 160
USER_AGENT = "DalimssSeoPrCheck/1.0 (+https://dalimss.news)"

DANGLING_ENGLISH = {
    "from", "to", "and", "or", "of", "for", "vs", "with", "in", "at", "the", "a",
    "on", "by", "as", "after", "near", "amid", "into", "over", "under",
    "who", "whose", "its", "his", "her", "their", "via", "than", "onto",
    "upon", "about", "across", "against", "among", "between", "during",
    "without", "within", "through", "toward", "towards",
}
DANGLING_HINDI = {
    "का", "की", "के", "को", "से", "में", "पर", "और", "या", "तक", "लिए",
    "वाला", "वाली", "वाले", "द्वारा", "बिना", "साथ",
    "पीली", "पीला", "पीले", "नारंगी", "लाल", "हरी", "हरा", "हरे",
    "नीली", "नीला", "नीले", "भारी", "घना", "घनी", "घने", "तेज",
    "हल्का", "हल्की", "मध्यम", "नया", "नई", "नए", "बड़ा", "बड़ी", "बड़े",
    "छोटा", "छोटी", "छोटे", "पुराना", "पुरानी", "अगला", "अगली", "अगले",
}


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title_parts: list[str] = []
        self.in_title = False
        self.metas: list[dict[str, str]] = []
        self.links: list[dict[str, str]] = []
        self.headings: list[tuple[int, str]] = []
        self._heading_level: int | None = None
        self._heading_parts: list[str] = []
        self.json_ld_chunks: list[str] = []
        self._in_json_ld = False
        self._json_ld_parts: list[str] = []
        self.article_hrefs: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attr = {key.lower(): (value or "") for key, value in attrs}
        if tag == "title":
            self.in_title = True
        elif tag == "meta":
            self.metas.append(attr)
        elif tag == "link":
            self.links.append(attr)
        elif tag in {"h1", "h2", "h3", "h4", "h5", "h6"}:
            self._heading_level = int(tag[1])
            self._heading_parts = []
        elif tag == "script" and attr.get("type", "").lower() == "application/ld+json":
            self._in_json_ld = True
            self._json_ld_parts = []
        elif tag == "a":
            href = attr.get("href", "")
            if href.startswith("/articles/"):
                path = href.split("?", 1)[0].split("#", 1)[0]
                if path not in self.article_hrefs:
                    self.article_hrefs.append(path)

    def handle_endtag(self, tag: str) -> None:
        if tag == "title":
            self.in_title = False
        elif tag in {"h1", "h2", "h3", "h4", "h5", "h6"} and self._heading_level:
            text = re.sub(r"\s+", " ", "".join(self._heading_parts)).strip()
            self.headings.append((self._heading_level, text))
            self._heading_level = None
            self._heading_parts = []
        elif tag == "script" and self._in_json_ld:
            self.json_ld_chunks.append("".join(self._json_ld_parts).strip())
            self._in_json_ld = False
            self._json_ld_parts = []

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        if self._heading_level:
            self._heading_parts.append(data)
        if self._in_json_ld:
            self._json_ld_parts.append(data)

    @property
    def title(self) -> str:
        return re.sub(r"\s+", " ", "".join(self.title_parts)).strip()


def collapse(value: str) -> str:
    return re.sub(r"\s+", " ", value or "").strip()


def strip_title_suffix(title: str) -> str:
    text = collapse(title)
    changed = True
    while changed:
        changed = False
        for suffix in TITLE_SUFFIXES:
            if text.endswith(suffix):
                text = text[: -len(suffix)].strip()
                changed = True
                break
    return text


def normalize_compare(value: str) -> str:
    text = collapse(value)
    text = text.replace("\u2018", "'").replace("\u2019", "'")
    text = text.replace("\u201c", '"').replace("\u201d", '"')
    return text.casefold()


def last_word(value: str) -> str:
    parts = collapse(value).split(" ")
    return parts[-1] if parts and parts[-1] else ""


def bare_word(value: str) -> str:
    return re.sub(r"[,:;।!?]+$", "", value).strip()


def title_truncates_mid_phrase(title: str, headline: str) -> bool:
    """True when title is a prefix of headline and stops mid-phrase."""
    short = strip_title_suffix(title)
    full = strip_title_suffix(headline)
    # Drop a bilingual H1 tail such as " | वाराणसी समाचार".
    if " | " in full:
        lead, tail = full.split(" | ", 1)
        if lead and tail:
            full = lead
    if not short or not full:
        return False
    short_cmp = normalize_compare(short)
    full_cmp = normalize_compare(full)
    if short_cmp == full_cmp:
        return False
    if not full_cmp.startswith(short_cmp):
        return False
    remainder = full_cmp[len(short_cmp) :]
    if remainder[:1] in {",", ":", ";", "।", "!", "?", "|"}:
        return False
    if remainder.lstrip().startswith("|"):
        return False
    if remainder[:1] not in {" ", "'"} and not remainder.startswith("'s"):
        # Prefix ended mid-token.
        return True

    ending = bare_word(last_word(short))
    ending_cmp = ending.casefold()
    if ending_cmp in DANGLING_ENGLISH or ending in DANGLING_HINDI:
        return True
    if re.search(r"['\u2019]s$", ending, re.I):
        return True
    next_token = remainder.lstrip(" '")
    if remainder.startswith("'s") or remainder.startswith("\u2019s"):
        return True
    # "at Varanasi" while the headline continues with the rest of the noun phrase.
    words = short.split(" ")
    if len(words) >= 2 and bare_word(words[-2]).casefold() in DANGLING_ENGLISH:
        if next_token:
            return True
    if ending in DANGLING_HINDI:
        return True
    return False


def meta_content(parser: PageParser, *, name: str | None = None, prop: str | None = None) -> str:
    for meta in parser.metas:
        if name and meta.get("name", "").lower() == name.lower():
            return collapse(meta.get("content", ""))
        if prop and meta.get("property", "").lower() == prop.lower():
            return collapse(meta.get("content", ""))
    return ""


def canonical_href(parser: PageParser) -> str:
    for link in parser.links:
        rel = {part.strip().lower() for part in link.get("rel", "").split()}
        if "canonical" in rel:
            return collapse(link.get("href", ""))
    return ""


def heading_hierarchy_ok(headings: list[tuple[int, str]]) -> tuple[bool, str]:
    if not any(level == 1 and text for level, text in headings):
        return False, "missing H1"
    seen_h1 = False
    h2_after_h1 = False
    previous = 0
    for level, _text in headings:
        if level == 1:
            seen_h1 = True
            h2_after_h1 = False
        if seen_h1 and level == 2:
            h2_after_h1 = True
        if seen_h1 and level >= 3 and not h2_after_h1:
            return False, "H1 skips to H%s without an H2" % level
        if previous and level > previous + 1:
            return False, "heading skip from H%s to H%s" % (previous, level)
        previous = level
    return True, ""


def walk_json(node: object) -> Iterable[object]:
    yield node
    if isinstance(node, dict):
        for value in node.values():
            yield from walk_json(value)
    elif isinstance(node, list):
        for item in node:
            yield from walk_json(item)


def json_ld_types(chunks: list[str]) -> tuple[set[str], list[str]]:
    types: set[str] = set()
    errors: list[str] = []
    for chunk in chunks:
        if not chunk:
            continue
        try:
            parsed = json.loads(chunk)
        except json.JSONDecodeError as exc:
            errors.append("invalid JSON-LD: %s" % exc)
            continue
        for node in walk_json(parsed):
            if isinstance(node, dict) and "@type" in node:
                raw = node["@type"]
                if isinstance(raw, list):
                    types.update(str(item) for item in raw)
                else:
                    types.add(str(raw))
    return types, errors


def canonical_matches(page_url: str, canonical: str) -> bool:
    if not canonical:
        return False
    page = urllib.parse.urlparse(page_url)
    canon = urllib.parse.urlparse(canonical)
    page_path = page.path.rstrip("/") or "/"
    canon_path = canon.path.rstrip("/") or "/"
    if page_path != canon_path:
        return False
    page_host = (page.hostname or "").lower()
    canon_host = (canon.hostname or "").lower()
    if not canon_host:
        return canonical.startswith("/")
    if canon_host == page_host:
        return True
    return canon_host in BRAND_HOSTS


def fetch(url: str, timeout: int = 30) -> tuple[int, str, str]:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            body = response.read().decode("utf-8", "replace")
            return int(response.status), body, response.geturl()
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", "replace") if exc.fp else ""
        return int(exc.code), body, url


def parse_html(html: str) -> PageParser:
    parser = PageParser()
    parser.feed(html)
    parser.close()
    return parser


def discover_article_paths(hub_html: dict[str, str], limit: int = 2) -> list[str]:
    found: list[str] = []
    preferred_hubs = ("/hindi", "/varanasi-news", "/category/education", "/")
    for hub in preferred_hubs:
        html = hub_html.get(hub, "")
        parser = parse_html(html) if html else None
        hrefs = parser.article_hrefs if parser else ARTICLE_HREF_RE.findall(html)
        for href in hrefs:
            path = href.split("?", 1)[0]
            if path not in found:
                found.append(path)
            if len(found) >= limit:
                return found
    return found


def check_page(
    path: str,
    status: int,
    html: str,
    final_url: str,
    *,
    article: bool,
) -> list[str]:
    failures: list[str] = []
    if status != 200:
        failures.append("HTTP %s" % status)
        return failures
    if not html.strip():
        failures.append("empty body")
        return failures

    parser = parse_html(html)
    title = parser.title
    if not title:
        failures.append("missing <title>")
    else:
        if len(title) < MIN_TITLE_LENGTH:
            failures.append("title too short (%s chars)" % len(title))
        if len(title) > MAX_TITLE_LENGTH:
            failures.append("title too long (%s chars)" % len(title))

    h1 = next((text for level, text in parser.headings if level == 1), "")
    og_title = meta_content(parser, prop="og:title")
    for headline in (h1, og_title):
        if title and headline and title_truncates_mid_phrase(title, headline):
            failures.append(
                "title looks truncated mid-phrase versus headline %r" % headline
            )
            break

    description = meta_content(parser, name="description")
    if not description:
        failures.append("missing meta description")
    elif len(description) > MAX_DESCRIPTION_LENGTH:
        failures.append("meta description is %s chars" % len(description))

    canonical = canonical_href(parser)
    if not canonical:
        failures.append("missing canonical")
    elif not canonical_matches(final_url, canonical):
        failures.append("canonical %r is not self-referencing for %s" % (canonical, path))

    robots = meta_content(parser, name="robots").lower()
    if "noindex" in robots:
        failures.append("robots has unexpected noindex")

    heading_ok, heading_error = heading_hierarchy_ok(parser.headings)
    if not heading_ok:
        failures.append(heading_error)

    og_image = meta_content(parser, prop="og:image")
    twitter_image = meta_content(parser, name="twitter:image")
    if not og_image:
        failures.append("missing og:image")
    if not twitter_image:
        failures.append("missing twitter:image")

    types, json_errors = json_ld_types(parser.json_ld_chunks)
    failures.extend(json_errors)
    if article:
        if "NewsArticle" not in types:
            failures.append("JSON-LD missing NewsArticle")
        if "SpeakableSpecification" not in types:
            failures.append("JSON-LD missing SpeakableSpecification")
    elif parser.json_ld_chunks and json_errors:
        pass

    return failures


def join_url(base: str, path: str) -> str:
    return urllib.parse.urljoin(base.rstrip("/") + "/", path.lstrip("/"))


def run_check(target: str, article_limit: int = 2) -> int:
    target = target.rstrip("/")
    hub_html: dict[str, str] = {}
    failures: list[str] = []

    for path in HUB_PATHS:
        url = join_url(target, path)
        try:
            status, html, final_url = fetch(url)
        except Exception as exc:  # noqa: BLE001 - surface fetch errors as check failures
            failures.append("%s: fetch failed (%s)" % (path, exc))
            continue
        hub_html[path] = html
        page_failures = check_page(path, status, html, final_url, article=False)
        for item in page_failures:
            failures.append("%s: %s" % (path, item))

    article_paths = discover_article_paths(hub_html, limit=article_limit)
    if len(article_paths) < 1:
        failures.append("could not discover article URLs from hubs")
    for path in article_paths:
        url = join_url(target, path)
        try:
            status, html, final_url = fetch(url)
        except Exception as exc:  # noqa: BLE001
            failures.append("%s: fetch failed (%s)" % (path, exc))
            continue
        page_failures = check_page(path, status, html, final_url, article=True)
        for item in page_failures:
            failures.append("%s: %s" % (path, item))

    if failures:
        print("SEO PR check failed:")
        for item in failures:
            print(" - %s" % item)
        return 1

    checked = list(HUB_PATHS) + article_paths
    print("SEO PR check passed for %s" % target)
    for path in checked:
        print(" - %s" % path)
    return 0


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--target",
        default=os.environ.get("TARGET_URL", ""),
        help="Base URL to check, for example a Vercel preview URL",
    )
    parser.add_argument(
        "--article-limit",
        type=int,
        default=2,
        help="How many article URLs to discover from the hubs",
    )
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    target = (args.target or "").strip()
    if not target:
        print("TARGET_URL or --target is required", file=sys.stderr)
        return 2
    return run_check(target, article_limit=args.article_limit)


if __name__ == "__main__":
    sys.exit(main())
