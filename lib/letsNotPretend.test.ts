import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CGP_SPOTLIGHT_SERIES_URL,
  FABA_FILMS_SERIES_URL,
  JUST_VIBIN_MEDIA_SERIES_URL,
  LETS_NOT_PRETEND_VERSUS_EPISODES,
  dedupeSameAs,
  isLetsNotPretendShow,
  letsNotPretendSeriesSameAs,
  letsNotPretendVersusMediaUrl,
} from "./letsNotPretend";

assert.equal(isLetsNotPretendShow("Let's Not Pretend"), true);
assert.equal(isLetsNotPretendShow("  let's not pretend "), true);
assert.equal(isLetsNotPretendShow("Let’s Not Pretend"), true);
assert.equal(isLetsNotPretendShow("Dalimss News OTT"), false);

assert.deepEqual(letsNotPretendSeriesSameAs(), [
  FABA_FILMS_SERIES_URL,
  CGP_SPOTLIGHT_SERIES_URL,
  JUST_VIBIN_MEDIA_SERIES_URL,
]);
assert.deepEqual(
  letsNotPretendSeriesSameAs([
    CGP_SPOTLIGHT_SERIES_URL,
    FABA_FILMS_SERIES_URL,
    CGP_SPOTLIGHT_SERIES_URL,
  ]),
  [CGP_SPOTLIGHT_SERIES_URL, FABA_FILMS_SERIES_URL, JUST_VIBIN_MEDIA_SERIES_URL]
);
assert.deepEqual(dedupeSameAs(["https://example.com", "https://example.com"]), [
  "https://example.com",
]);

const show = "Let's Not Pretend";
for (const episode of LETS_NOT_PRETEND_VERSUS_EPISODES) {
  assert.equal(
    letsNotPretendVersusMediaUrl({
      showName: show,
      title: `Episode ${episode.number} - Title`,
      episodeNumber: episode.number,
      seasonNumber: episode.number === 4 ? null : 1,
      contentType: "episode",
    }),
    episode.url
  );
}

assert.equal(
  letsNotPretendVersusMediaUrl({
    slug: "ep-5-w-shivani-kapoor-v2",
    showName: "Dalimss News OTT",
    title: "Episode 5 - Are we raising them or breaking them?",
    episodeNumber: 5,
    seasonNumber: null,
    contentType: "episode",
  }),
  "https://versusmedia.com/episodes/1252765154"
);
assert.equal(
  letsNotPretendVersusMediaUrl({
    slug: "ep-5-w-shivani-kapoor-v2",
    showName: "Dalimss News Podcasts",
    title: "Episode 5 - Are we raising them or breaking them?",
    episodeNumber: 5,
    contentType: "episode",
  }),
  "https://versusmedia.com/episodes/1252765154"
);

assert.equal(
  letsNotPretendVersusMediaUrl({
    slug: "ep-5-w-shivani-kapoor-v2",
    showName: "Dalimss News OTT",
    title: "A different interview",
    episodeNumber: 5,
    contentType: "episode",
  }),
  null
);
assert.equal(
  letsNotPretendVersusMediaUrl({
    showName: "Dalimss News OTT",
    title: "Episode 5 - Are we raising them or breaking them?",
    episodeNumber: 5,
    contentType: "episode",
  }),
  null
);
assert.equal(
  letsNotPretendVersusMediaUrl({
    showName: "Another Show",
    title: "Episode 5 - Something else",
    episodeNumber: 5,
    contentType: "episode",
  }),
  null
);
assert.equal(
  letsNotPretendVersusMediaUrl({
    showName: show,
    title: "Let's Not Pretend - Official Teaser",
    episodeNumber: 1,
    seasonNumber: 1,
    contentType: "trailer",
  }),
  null
);
assert.equal(
  letsNotPretendVersusMediaUrl({
    showName: show,
    title: "Episode 1 - Later season",
    episodeNumber: 1,
    seasonNumber: 2,
    contentType: "episode",
  }),
  null
);
assert.equal(
  letsNotPretendVersusMediaUrl({
    showName: show,
    episodeNumber: 7,
    contentType: "episode",
  }),
  null
);
assert.equal(
  letsNotPretendVersusMediaUrl({
    showName: show,
    episodeNumber: null,
    contentType: "episode",
  }),
  null
);

const indexSource = readFileSync(
  new URL("../pages/ott/index.tsx", import.meta.url),
  "utf8"
);
const episodeSource = readFileSync(
  new URL("../pages/ott/[slug].tsx", import.meta.url),
  "utf8"
);

assert.match(indexSource, /Where to watch/);
assert.match(indexSource, /Watch episodes on VersusMedia/);
assert.match(indexSource, /FABA_FILMS_SERIES_URL/);
assert.match(indexSource, /CGP_SPOTLIGHT_SERIES_URL/);
assert.match(indexSource, /href=\{JUST_VIBIN_MEDIA_SERIES_URL\}/);
assert.equal(
  JUST_VIBIN_MEDIA_SERIES_URL,
  "https://justvibinmedia.lightcast.com/content/sc_60499_31155"
);
assert.match(indexSource, /LETS_NOT_PRETEND_VERSUS_EPISODES/);
assert.match(indexSource, /letsNotPretendSeriesSameAs\(\)/);
assert.doesNotMatch(indexSource, /nofollow|sponsored/);
assert.match(indexSource, /rel="noopener"/);

assert.match(episodeSource, /Watch this episode on VersusMedia/);
assert.match(episodeSource, /letsNotPretendVersusMediaUrl\(/);
assert.match(episodeSource, /sameAs: \[versusMediaUrl\]/);
assert.doesNotMatch(episodeSource, /nofollow|sponsored/);
