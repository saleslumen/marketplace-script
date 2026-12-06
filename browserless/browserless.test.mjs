import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const root = dirname(fileURLToPath(import.meta.url));
const loadScript = (handler, configuration = { endpoint: "https://production-sfo.browserless.io" }) => {
  const calls = [];
  let keyReads = 0;
  const context = createContext({
    ScriptContext: { configuration },
    ConnectionApp: { getApiKey: async (key) => { keyReads += 1; assert.equal(key, "browserless"); return "test-token"; } },
    UrlFetchApp: { fetch: async (url, options) => {
      calls.push({ url, options });
      const result = await handler(url, options);
      return { getResponseCode: () => result.status || 200, getContentText: () => typeof result.body === "string" ? result.body : JSON.stringify(result.body) };
    } },
  });
  runInContext(readFileSync(join(root, "http.js"), "utf8"), context);
  for (const file of readdirSync(root).filter((name) => name.endsWith(".js") && name !== "http.js").sort()) runInContext(readFileSync(join(root, file), "utf8"), context);
  return { api: context, calls, keyReads: () => keyReads };
};

test("content forwards the native request and returns rendered HTML unchanged", async () => {
  const html = "<html><body>Rendered</body></html>";
  const script = loadScript(async () => ({ body: html }));
  const request = { url: "https://example.com", gotoOptions: { waitUntil: "networkidle0" } };
  assert.equal(await script.api.content(request), html);
  assert.equal(script.calls[0].url, "https://production-sfo.browserless.io/content?token=test-token");
  assert.equal(script.calls[0].options.headers.Accept, "text/html");
  assert.equal(script.calls[0].options.payload, JSON.stringify(request));
});

test("content forwards documented query parameters alongside token", async () => {
  const script = loadScript(async () => ({ body: "<html></html>" }));
  await script.api.content({
    url: "https://example.com",
    query: { timeout: 60000, blockAds: true, trackingId: "run-1", allowedDomains: ["example.com", "cdn.example.com"] },
  });
  const url = new URL(script.calls[0].url);
  assert.equal(url.pathname, "/content");
  assert.equal(url.searchParams.get("token"), "test-token");
  assert.equal(url.searchParams.get("timeout"), "60000");
  assert.equal(url.searchParams.get("blockAds"), "true");
  assert.equal(url.searchParams.get("trackingId"), "run-1");
  assert.deepEqual(url.searchParams.getAll("allowedDomains"), ["example.com", "cdn.example.com"]);
  assert.equal(script.calls[0].options.payload, JSON.stringify({ url: "https://example.com" }));
});

test("content preserves whitespace-only HTML exactly", async () => {
  const script = loadScript(async () => ({ body: "   " }));
  assert.equal(await script.api.content({ url: "https://example.com" }), "   ");
});

test("scrape forwards the native request and returns JSON unchanged", async () => {
  const body = { data: [{ selector: "h1", results: [{ text: "Title", html: "Title", attributes: [], height: 0, left: 0, top: 0, width: 0 }] }] };
  const script = loadScript(async () => ({ body }));
  const request = { url: "https://example.com", elements: [{ selector: "h1" }] };
  assert.equal(JSON.stringify(await script.api.scrape(request)), JSON.stringify(body));
  assert.equal(script.calls[0].url, "https://production-sfo.browserless.io/scrape?token=test-token");
  assert.equal(script.calls[0].options.headers.Accept, "application/json");
  assert.equal(script.calls[0].options.payload, JSON.stringify(request));
});

test("scrape accepts html without url", async () => {
  const script = loadScript(async () => ({ body: { data: [] } }));
  const request = { html: "<html><body><h1>Title</h1></body></html>", elements: [{ selector: "h1" }] };
  assert.equal(JSON.stringify(await script.api.scrape(request)), JSON.stringify({ data: [] }));
  assert.equal(script.calls[0].options.payload, JSON.stringify(request));
});

test("scrape forwards query parameters and ignores query.token", async () => {
  const script = loadScript(async () => ({ body: { data: [] } }));
  await script.api.scrape({
    url: "https://example.com",
    elements: [{ selector: "h1" }],
    query: { token: "override-me", proxy: "residential", launch: { stealth: true } },
  });
  const url = new URL(script.calls[0].url);
  assert.equal(url.searchParams.get("token"), "test-token");
  assert.equal(url.searchParams.get("proxy"), "residential");
  assert.equal(url.searchParams.get("launch"), JSON.stringify({ stealth: true }));
});

test("scrape preserves a whitespace-only native response body", async () => {
  const script = loadScript(async () => ({ body: " \n " }));
  assert.equal(await script.api.scrape({ url: "https://example.com", elements: [{ selector: "h1" }] }), " \n ");
});

test("request failures redact the query token", async () => {
  const script = loadScript(async () => ({ status: 401, body: { error: { message: "invalid token test-token in https://host/?token=test-token" } } }));
  await assert.rejects(() => script.api.content({ url: "https://example.com" }), (error) => {
    assert.match(error.message, /BROWSERLESS_REQUEST_FAILED: 401/);
    assert.equal(error.message.includes("test-token"), false);
    return true;
  });
});

test("content and scrape validate documented input without making a request", async () => {
  const script = loadScript(async () => ({ body: "unexpected" }));
  await assert.rejects(() => script.api.content({}), /url or html is required/);
  await assert.rejects(() => script.api.scrape({ url: "https://example.com" }), /url or html and elements are required/);
  await assert.rejects(() => script.api.scrape({ html: "<p>x</p>" }), /url or html and elements are required/);
  await assert.rejects(() => script.api.content({ url: "https://example.com", query: [] }), /query must be an object/);
  assert.equal(script.calls.length, 0);
});

test("endpoint validation happens before reading the API token", async () => {
  const script = loadScript(async () => ({ body: "unexpected" }), { endpoint: "http://browserless.example" });
  await assert.rejects(() => script.api.content({ url: "https://example.com" }), /BROWSERLESS_NOT_CONFIGURED/);
  assert.equal(script.keyReads(), 0);
  assert.equal(script.calls.length, 0);
});