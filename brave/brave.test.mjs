import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const root = dirname(fileURLToPath(import.meta.url));
const API_KEY = "vault-brave-token";
const sampleResponse = {
  type: "search",
  query: { original: "brave search", show_strict_warning: false },
  web: { results: [{ title: "Brave Search", url: "https://search.brave.com/" }] },
};
const loadScript = (handler) => {
  const calls = [];
  const context = createContext({
    ConnectionApp: {
      getApiKey: async (key) => {
        if (key !== "brave") throw new Error(`AUTH_NOT_CONNECTED: ${key}`);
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
        const result = handler ? await handler({ url, method: String(options.method || "GET").toUpperCase(), headers: options.headers || {} }) : { status: 200, body: sampleResponse };
        const body = result.body === undefined ? {} : result.body;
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
const parsedUrl = (url) => new URL(url);

test("searchWeb sends GET query params, auth header, and returns the Brave body unchanged", async () => {
  const script = loadScript(() => ({ body: sampleResponse }));
  const result = await script.api.searchWeb({
    q: "brave search",
    country: "US",
    count: 10,
    spellcheck: false,
    result_filter: ["web", "news"],
    "x-loc-lat": 37.787,
    "x-loc-long": -122.4,
  });
  assert.equal(JSON.stringify(result), JSON.stringify(sampleResponse));
  assert.equal(script.calls.length, 1);
  assert.equal(script.calls[0].method, "GET");
  assert.equal(script.calls[0].headers["X-Subscription-Token"], API_KEY);
  assert.equal(script.calls[0].headers.Accept, "application/json");
  assert.equal(script.calls[0].headers["x-loc-lat"], "37.787");
  assert.equal(script.calls[0].headers["x-loc-long"], "-122.4");
  assert.equal(script.calls[0].muteHttpExceptions, true);
  assert.equal(script.calls[0].payload, undefined);
  const url = parsedUrl(script.calls[0].url);
  assert.equal(url.origin + url.pathname, "https://api.search.brave.com/res/v1/web/search");
  assert.equal(url.searchParams.get("q"), "brave search");
  assert.equal(url.searchParams.get("country"), "US");
  assert.equal(url.searchParams.get("count"), "10");
  assert.equal(url.searchParams.get("spellcheck"), "false");
  assert.deepEqual(url.searchParams.getAll("result_filter"), ["web", "news"]);
  assert.equal(JSON.stringify(result).includes(API_KEY), false);
});

test("searchWebPost sends JSON body with Brave field names", async () => {
  const script = loadScript(() => ({ body: sampleResponse }));
  const result = await script.api.searchWebPost({
    q: "Brave Search",
    country: "US",
    search_lang: "en",
    count: 20,
    goggles: "https://example.com/goggle.goggle",
    operators_fallback: true,
    "x-loc-city": "San Francisco",
  });
  assert.equal(JSON.stringify(result), JSON.stringify(sampleResponse));
  assert.equal(script.calls[0].method, "POST");
  assert.equal(script.calls[0].headers["X-Subscription-Token"], API_KEY);
  assert.equal(script.calls[0].headers["Content-Type"], "application/json");
  assert.equal(script.calls[0].headers["x-loc-city"], "San Francisco");
  assert.equal(parsedUrl(script.calls[0].url).pathname, "/res/v1/web/search");
  assert.deepEqual(JSON.parse(script.calls[0].payload), {
    q: "Brave Search",
    country: "US",
    search_lang: "en",
    count: 20,
    goggles: "https://example.com/goggle.goggle",
    operators_fallback: true,
  });
});

test("invalid input and failed requests use Brave error prefixes", async () => {
  const script = loadScript(() => ({ body: sampleResponse }));
  const before = script.calls.length;
  await assert.rejects(() => script.api.searchWeb({}), /BRAVE_INVALID_INPUT: q is required/);
  await assert.rejects(() => script.api.searchWeb({ q: "" }), /BRAVE_INVALID_INPUT: q must be at least 1 characters/);
  await assert.rejects(() => script.api.searchWeb({ q: "x", count: 25 }), /BRAVE_INVALID_INPUT: count must be an integer from 1 to 20/);
  await assert.rejects(() => script.api.searchWeb({ q: "x", unknown: true }), /BRAVE_INVALID_INPUT: unknown is not a parameter/);
  await assert.rejects(() => script.api.searchWeb({ q: "x", country: "ZZ" }), /BRAVE_INVALID_INPUT: country must be a supported country value/);
  await assert.rejects(() => script.api.searchWeb({ q: "x", search_lang: "xx" }), /BRAVE_INVALID_INPUT: search_lang must be a supported search_lang value/);
  await assert.rejects(() => script.api.searchWeb({ q: "x", ui_lang: "en-XX" }), /BRAVE_INVALID_INPUT: ui_lang must be a supported ui_lang value/);
  await assert.rejects(
    () => script.api.searchWebPost({ q: "x", goggles: ["a", "b", "c", "d"] }),
    /BRAVE_INVALID_INPUT: goggles must contain at most 3 items/,
  );
  assert.equal(script.calls.length, before);
  const nonJson = loadScript(() => ({ status: 200, body: "<html>not json</html>" }));
  await assert.rejects(() => nonJson.api.searchWeb({ q: "test" }), /BRAVE_INVALID_RESPONSE: expected JSON/);
  const failed = loadScript(() => ({
    status: 422,
    body: {
      type: "ErrorResponse",
      error: { code: "SUBSCRIPTION_TOKEN_INVALID", detail: `The provided API key is invalid: ${API_KEY}` },
    },
  }));
  await assert.rejects(() => failed.api.searchWeb({ q: "test" }), (error) => {
    assert.match(error.message, /^BRAVE_REQUEST_FAILED: 422 /);
    assert.equal(error.message.includes(API_KEY), false);
    assert.equal(failed.calls[0].muteHttpExceptions, true);
    return true;
  });
});

test("manifest has the brave API key connection and Brave external domain", () => {
  const manifest = JSON.parse(readFileSync(join(root, "appsscript.json"), "utf8"));
  assert.equal(manifest.runtime, "nodejs22");
  assert.equal(manifest.timeZone, "UTC");
  assert.deepEqual(manifest.marketplace.permissions.externalDomains, ["https://api.search.brave.com"]);
  assert.equal(manifest.marketplace.connections[0].kind, "API_KEY");
  assert.equal(manifest.marketplace.connections[0].key, "brave");
});