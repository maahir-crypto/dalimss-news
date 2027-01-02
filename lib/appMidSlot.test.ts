import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rehypeAppMidSlot } from "./appMidSlot";
import { appCtaForStory } from "./appCta";

type N = { type: string; tagName?: string; value?: string; children?: N[]; properties?: Record<string, unknown> };
const p = (t: string): N => ({ type: "element", tagName: "p", children: [{ type: "text", value: t }] });
const ad = (): N => ({ type: "element", tagName: "ad-slot", children: [] });
const h2 = (): N => ({ type: "element", tagName: "h2", children: [{ type: "text", value: "H" }] });

function run(children: N[], enabled = true): string[] {
  const tree = { children };
  rehypeAppMidSlot({ enabled })()(tree);
  return tree.children.map((n) => n.tagName ?? n.type);
}

// Disabled: nothing inserted
assert.equal(run([p("1"), p("2"), p("3"), p("4"), p("5"), p("6"), p("7")], false).includes("app-mid-slot"), false);

// Short story: nothing inserted
assert.equal(run([p("1"), p("2"), p("3")]).includes("app-mid-slot"), false);

// Long story with ads after paragraph 3 and 7
{
  const kids: N[] = [];
  for (let i = 1; i <= 12; i++) {
    kids.push(p(String(i)));
    if (i === 3 || i === 7) kids.push(ad());
  }
  const tags = run(kids);
  assert.equal(tags.filter((t) => t === "app-mid-slot").length, 1);
  const i = tags.indexOf("app-mid-slot");
  // Not next to an ad, and one block of separation on both sides
  for (const d of [-2, -1, 1, 2]) {
    assert.notEqual(tags[i + d], "ad-slot", `ad at offset ${d}`);
  }
  assert.ok(i > 1 && i < tags.length - 2);
}

// Story whose middle is boxed by ads: the box moves to a safe spot or is skipped
{
  const kids: N[] = [p("1"), p("2"), ad(), p("3"), p("4"), ad(), p("5"), p("6")];
  const tags = run(kids);
  const i = tags.indexOf("app-mid-slot");
  if (i >= 0) {
    for (const d of [-2, -1, 1, 2]) assert.notEqual(tags[i + d], "ad-slot");
  }
}

// With headings mixed in
{
  const kids: N[] = [p("1"), h2(), p("2"), p("3"), ad(), p("4"), h2(), p("5"), p("6"), p("7"), ad(), p("8"), p("9")];
  const tags = run(kids);
  assert.equal(tags.filter((t) => t === "app-mid-slot").length, 1);
  const i = tags.indexOf("app-mid-slot");
  for (const d of [-2, -1, 1, 2]) assert.notEqual(tags[i + d], "ad-slot");
}

// UTM: story boxes use utm_source=dalimss_news
const end = appCtaForStory({ title: "Varanasi library timings", slug: "varanasi-library-x", category: "Varanasi", language: "en" })!;
const mid = appCtaForStory({ title: "Varanasi library timings", slug: "varanasi-library-x", category: "Varanasi", language: "en" }, "article_mid")!;
assert.ok(end.href.includes("utm_source%3Ddalimss_news"));
assert.ok(end.href.includes("utm_medium%3Dinline"));
assert.ok(end.href.includes("utm_campaign%3Dvaranasi_launch"));
assert.ok(end.href.includes("utm_content%3Darticle"));
assert.ok(mid.href.includes("utm_content%3Darticle_mid"));
assert.ok(end.iosHref.includes("utm_source=dalimss_news"));
assert.ok(end.iosHref.includes("utm_medium=inline"));
assert.equal(end.iosHref.includes("pt="), false);
assert.ok(mid.href.includes("utm_medium%3Dinline"));

// Accident stories get the mid box; suicide stories do not
assert.ok(appCtaForStory({ title: "Varanasi road accident kills two", slug: "x", category: "Varanasi" }, "article_mid"));
assert.equal(
  appCtaForStory({ title: "Varanasi hotel suicide: two found dead", slug: "x", category: "Varanasi" }, "article_mid"),
  null
);

// Article template renders no Pocket Jyotish unit
{
  const src = readFileSync(new URL("../pages/articles/[slug].tsx", import.meta.url), "utf8");
  assert.equal(/<Partner[A-Za-z]*/.test(src), false);
  assert.equal(src.includes("pocketjyotish"), false);
  assert.equal(src.split('"app-mid-slot": () =>').length - 1, 1);
  assert.ok(src.includes("rehypeAppMidSlot({ enabled: Boolean(appCtaMid) })"));
  assert.ok(src.includes("rehypeAdSlots({ after: [3, 7] })"));
}

console.log("appMidSlot tests passed");
