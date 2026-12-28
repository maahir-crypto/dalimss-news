import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const raw = readFileSync(
  new URL("../public/.well-known/apple-app-site-association", import.meta.url),
  "utf8"
);
const data = JSON.parse(raw) as {
  applinks: {
    details: Array<{
      appIDs?: string[];
      appID?: string;
      paths?: string[];
      components?: Array<{ "/": string; exclude?: boolean }>;
    }>;
  };
};

assert.equal(data.applinks.details.length, 1);
assert.equal(data.applinks.details[0].appID, "7GN6V6J94S.com.dalimss.news");
assert.deepEqual(data.applinks.details[0].appIDs, [
  "7GN6V6J94S.com.dalimss.news",
]);
assert.ok(data.applinks.details[0].paths?.includes("/articles/*"));
assert.ok(data.applinks.details[0].paths?.includes("/varanasi-news"));
assert.ok(data.applinks.details[0].paths?.includes("/gurugram-news"));
assert.ok(data.applinks.details[0].paths?.includes("/app"));
assert.ok(data.applinks.details[0].paths?.includes("/jobs"));
assert.ok(data.applinks.details[0].paths?.includes("/jobs/*"));

const nextConfig = readFileSync(new URL("../next.config.mjs", import.meta.url), "utf8");
assert.ok(nextConfig.includes("/.well-known/apple-app-site-association"));
assert.ok(nextConfig.includes("application/json"));

const documentSrc = readFileSync(new URL("../pages/_document.tsx", import.meta.url), "utf8");
assert.ok(documentSrc.includes("apple-itunes-app"));
assert.ok(documentSrc.includes("appleItunesAppContent"));
const argumentSrc = readFileSync(new URL("./appleAppArgument.ts", import.meta.url), "utf8");
assert.ok(argumentSrc.includes("app-id="));
assert.ok(argumentSrc.includes("APP_STORE_ID"));
assert.ok(argumentSrc.includes("app-argument="));

console.log("appleAppSiteAssociation.test.ts ok");
