import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const root = dirname(fileURLToPath(import.meta.url));
const base = "https://api.spider.cloud";
const API_KEY = "vault-spider-key";
const loadScript = (handler) => {
  const calls = [];
  const context = createContext({
    ConnectionApp: {
      getApiKey: async (key) => {
        assert.equal(key, "spider_cloud");
        return API_KEY;
      },
    },
    UrlFetchApp: {
      fetch: async (url, options = {}) => {
        calls.push({
          url,
          method: String(options.method || "GET").toUpperCase(),
          payload: options.payload,
          headers: options.headers || {},
          muteHttpExceptions: options.muteHttpExceptions === true,
        });
        const result = handler ? await handler({ url, method: String(options.method || "GET").toUpperCase(), calls }) : { status: 200, body: [] };
        const body = result.body === undefined ? [] : result.body;
        return {
          getResponseCode: () => Number(result.status) || 200,
          getContentText: () => (typeof body === "string" ? body : JSON.stringify(body)),
        };
      },
    },
  });
  runInContext(readFileSync(join(root, "http.js"), "utf8"), context);
  for (const fileName of readdirSync(root).filter((name) => name.endsWith(".js") && name !== "http.js").sort()) {
    runInContext(readFileSync(join(root, fileName), "utf8"), context);
  }
  return { api: context, calls };
};
const lastPayload = (calls) => JSON.parse(calls[calls.length - 1].payload);

test("scrapeWebsite POSTs RequestParams without default return_format", async () => {
  const upstream = [{ url: "https://example.com", content: "# Hi", status: 200, error: null }];
  const script = loadScript(() => ({ body: upstream }));
  const request = { url: " https://example.com ", stealth: true, metadata: true };
  assert.equal(JSON.stringify(await script.api.scrapeWebsite(request)), JSON.stringify(upstream));
  assert.equal(script.calls[0].method, "POST");
  assert.equal(script.calls[0].url, `${base}/scrape`);
  assert.equal(script.calls[0].headers.Authorization, `Bearer ${API_KEY}`);
  assert.equal(script.calls[0].headers.Accept, "application/json");
  assert.deepEqual(lastPayload(script.calls), { url: "https://example.com", stealth: true, metadata: true });
});

test("scrapeWebsite forwards return_format unchanged", async () => {
  const script = loadScript(() => ({ body: [] }));
  await script.api.scrapeWebsite({ url: "https://example.com", return_format: "markdown" });
  assert.deepEqual(lastPayload(script.calls), { url: "https://example.com", return_format: "markdown" });
});

test("crawlWebsite forwards RequestParams including limit", async () => {
  const upstream = [{ url: "https://example.com", status: 200 }];
  const script = loadScript(() => ({ body: upstream }));
  await script.api.crawlWebsite({ url: "https://example.com", limit: 25, depth: 3 });
  assert.equal(script.calls[0].url, `${base}/crawl`);
  assert.deepEqual(lastPayload(script.calls), { url: "https://example.com", limit: 25, depth: 3 });
});

test("searchWeb forwards SearchRequestParams with upstream field names", async () => {
  const ranked = { content: [{ title: "A", url: "https://a.test" }] };
  const script = loadScript(() => ({ body: ranked }));
  assert.equal(
    JSON.stringify(await script.api.searchWeb({ search: " rust ", search_limit: 5, country: "us" })),
    JSON.stringify(ranked),
  );
  assert.equal(script.calls[0].url, `${base}/search`);
  assert.deepEqual(lastPayload(script.calls), { search: "rust", search_limit: 5, country: "us" });
});

test("searchWeb passes search_limit, num, limit, and fetch_page_content separately", async () => {
  const script = loadScript(() => ({ body: { content: [] } }));
  await script.api.searchWeb({
    search: "q",
    search_limit: 3,
    num: 8,
    limit: 50,
    fetch_page_content: true,
    depth: 2,
  });
  assert.deepEqual(lastPayload(script.calls), {
    search: "q",
    search_limit: 3,
    num: 8,
    limit: 50,
    fetch_page_content: true,
    depth: 2,
  });
});

test("operations validate required fields without calling the API", async () => {
  const script = loadScript(() => ({ body: "unexpected" }));
  await assert.rejects(() => script.api.scrapeWebsite({}), /url must be a non-empty string/);
  await assert.rejects(() => script.api.crawlWebsite(null), /url must be a non-empty string/);
  await assert.rejects(() => script.api.searchWeb({ search: "   " }), /search must be a non-empty string/);
  assert.equal(script.calls.length, 0);
});

test("spiderCloudRequest returns parsed JSON and throws SPIDER_CLOUD_REQUEST_FAILED on error", async () => {
  const script = loadScript(({ calls }) => {
    if (calls.length === 1) return { status: 200, body: [{ ok: true }] };
    return { status: 429, body: { error: "rate limited", code: "rate_limited" } };
  });
  assert.equal(JSON.stringify(await script.api.scrapeWebsite({ url: "https://example.com" })), JSON.stringify([{ ok: true }]));
  await assert.rejects(
    () => script.api.scrapeWebsite({ url: "https://example.com" }),
  /SPIDER_CLOUD_REQUEST_FAILED \(429\)/);
});

test("appsscript.json is valid JSON", () => {
  const manifest = JSON.parse(readFileSync(join(root, "appsscript.json"), "utf8"));
  assert.equal(manifest.marketplace.connections[0].key, "spider_cloud");
  assert.deepEqual(manifest.marketplace.permissions.externalDomains, ["https://api.spider.cloud"]);
});