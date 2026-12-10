import assert from "node:assert/strict";
import {
  CITY_TODAY_WINDOW_MS,
  buildCityTodayBlock,
  cityTodayDateTime,
  formatCityTodayDate,
  formatCityTodayTime,
  isCityStoryFromToday,
} from "./cityToday";

const NOW = new Date("2026-11-29T10:55:00.000Z");

{
  assert.equal(formatCityTodayTime("2026-11-29T10:55:00.000Z"), "29 Nov, 4:25 PM IST");
  assert.equal(formatCityTodayTime("2026-11-29T06:30:00.000Z"), "29 Nov, 12:00 PM IST");
  assert.equal(formatCityTodayTime("2026-11-29T18:30:00.000Z"), "30 Nov, 12:00 AM IST");
  assert.equal(formatCityTodayTime("2026-01-05T02:05:00.000Z"), "5 Jan, 7:35 AM IST");
  assert.equal(formatCityTodayTime("not-a-date"), "");
  assert.equal(
    cityTodayDateTime("2026-11-29T10:55:00.000Z"),
    "2026-11-29T16:25:00.000+05:30"
  );
}

{
  const stories = [
    { slug: "old-1", title: "Old one", publishedAt: "2026-11-20T00:00:00.000Z" },
    { slug: "new-2", title: "Second", publishedAt: "2026-11-29T10:00:00.000Z" },
    { slug: "old-2", title: "Old two", publishedAt: "2026-11-21T00:00:00.000Z" },
    { slug: "new-1", title: "Newest", publishedAt: "2026-11-29T11:00:00.000Z" },
    { slug: "new-4", title: "Fourth", publishedAt: "2026-11-29T08:00:00.000Z" },
    { slug: "new-3", title: "Third", publishedAt: "2026-11-29T09:00:00.000Z" },
    { slug: "new-5", title: "Fifth", publishedAt: "2026-11-29T07:00:00.000Z" },
  ];
  const block = buildCityTodayBlock({
    cityName: "Varanasi",
    stories,
    now: NOW,
  });
  assert.ok(block);
  assert.deepEqual(
    block.items.map((item) => item.slug),
    ["new-1", "new-2", "new-3", "new-4", "new-5"]
  );
  assert.equal(block.items.length, 5);
  assert.equal(block.heading, "Today in Varanasi");
  assert.equal(block.items[0].label, "29 Nov, 4:30 PM IST");
  assert.equal(block.items[0].dateTime, "2026-11-29T16:30:00.000+05:30");
  assert.equal(block.items[0].title, "Newest");
  assert.equal(
    block.items.some((item) => item.slug === "old-1" || item.slug === "old-2"),
    false
  );
}

{
  const edge = new Date(NOW.getTime() - CITY_TODAY_WINDOW_MS).toISOString();
  const justOlder = new Date(NOW.getTime() - CITY_TODAY_WINDOW_MS - 1).toISOString();
  assert.equal(isCityStoryFromToday(edge, NOW), true);
  assert.equal(isCityStoryFromToday(justOlder, NOW), false);

  const onTheLine = buildCityTodayBlock({
    cityName: "Gurugram",
    now: NOW,
    stories: [{ slug: "edge", title: "On the line", publishedAt: edge }],
  });
  assert.ok(onTheLine);
  assert.equal(onTheLine.heading, "Today in Gurugram");

  const pastTheLine = buildCityTodayBlock({
    cityName: "Gurugram",
    now: NOW,
    stories: [{ slug: "older", title: "Just older", publishedAt: justOlder }],
  });
  assert.ok(pastTheLine);
  assert.equal(pastTheLine.heading, "Latest from Gurugram");

  const mixed = buildCityTodayBlock({
    cityName: "Varanasi",
    now: NOW,
    stories: [
      { slug: "older", title: "Just older", publishedAt: justOlder },
      { slug: "edge", title: "On the line", publishedAt: edge },
    ],
  });
  assert.ok(mixed);
  assert.equal(mixed.heading, "Today in Varanasi");
  assert.deepEqual(
    mixed.items.map((item) => item.slug),
    ["edge", "older"]
  );
}

{
  const few = buildCityTodayBlock({
    cityName: "Gurugram",
    now: NOW,
    stories: [
      { slug: "b", title: "Second", publishedAt: "2026-11-01T00:00:00.000Z" },
      { slug: "a", title: "First", publishedAt: "2026-11-02T04:15:00.000Z" },
    ],
  });
  assert.ok(few);
  assert.equal(few.heading, "Latest from Gurugram");
  assert.equal(few.items.length, 2);
  assert.deepEqual(
    few.items.map((item) => item.slug),
    ["a", "b"]
  );
  assert.equal(few.items[0].label, "2 Nov, 9:45 AM IST");
}

{
  assert.equal(
    buildCityTodayBlock({ cityName: "Varanasi", now: NOW, stories: [] }),
    null
  );
  assert.equal(
    buildCityTodayBlock({
      cityName: "Gurugram",
      now: NOW,
      stories: [{ slug: "blank", title: "   ", publishedAt: NOW.toISOString() }],
    }),
    null
  );
  assert.equal(
    buildCityTodayBlock({
      cityName: "   ",
      now: NOW,
      stories: [{ slug: "story", title: "Story", publishedAt: NOW.toISOString() }],
    }),
    null
  );
}

console.log("cityToday.test.ts ok");

{
  assert.equal(formatCityTodayDate("2026-12-10T15:30:00.000Z"), "Thursday, 10 December 2026");
  assert.equal(formatCityTodayDate("2026-12-10T19:00:00.000Z"), "Friday, 11 December 2026");
  assert.equal(formatCityTodayDate("not-a-date"), "");
  const dated = buildCityTodayBlock({
    cityName: "Gurugram",
    stories: [{ slug: "g-1", title: "Fresh", publishedAt: "2026-12-10T12:00:00.000Z" }],
    now: "2026-12-10T15:30:00.000Z",
    dated: true,
    limit: 12,
  });
  assert.ok(dated);
  assert.equal(dated.heading, "Today in Gurugram: Thursday, 10 December 2026");
  const staleDated = buildCityTodayBlock({
    cityName: "Gurugram",
    stories: [{ slug: "g-1", title: "Old", publishedAt: "2026-12-01T12:00:00.000Z" }],
    now: "2026-12-10T15:30:00.000Z",
    dated: true,
  });
  assert.ok(staleDated);
  assert.equal(staleDated.heading, "Latest from Gurugram");
}
