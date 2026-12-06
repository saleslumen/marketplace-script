const BROWSERLESS_CONNECTION_KEY = "browserless";
const configuredEndpoint = () => {
  const configuration = (ScriptContext && ScriptContext.configuration) || {};
  const endpoint = typeof configuration.endpoint === "string" ? configuration.endpoint.trim().replace(/\/+$/, "") : "";
  if (!/^https:\/\/[A-Za-z0-9.-]+(?::\d+)?$/.test(endpoint)) {
    throw new Error("BROWSERLESS_NOT_CONFIGURED: endpoint must be an https origin");
  }
  return endpoint;
};
function encodeQueryValue(value) {
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "number") return String(value);
  if (typeof value === "string") return value;
  return JSON.stringify(value);
}
function buildBrowserlessUrl(endpoint, path, apiKey, query) {
  const parts = [`token=${encodeURIComponent(apiKey)}`];
  for (const [key, value] of Object.entries(query || {})) {
    if (key === "token" || value === undefined || value === null) continue;
    const encodedKey = encodeURIComponent(key);
    if (Array.isArray(value)) {
      for (const item of value) {
        if (item === undefined || item === null) continue;
        parts.push(`${encodedKey}=${encodeURIComponent(encodeQueryValue(item))}`);
      }
      continue;
    }
    parts.push(`${encodedKey}=${encodeURIComponent(encodeQueryValue(value))}`);
  }
  return `${endpoint}${path}?${parts.join("&")}`;
}
async function browserlessRequest(path, body, query, responseType) {
  const endpoint = configuredEndpoint();
  const apiKey = await ConnectionApp.getApiKey(BROWSERLESS_CONNECTION_KEY);
  let response;
  try {
    response = await UrlFetchApp.fetch(buildBrowserlessUrl(endpoint, path, apiKey, query), {
      method: "post",
      headers: { Accept: responseType === "html" ? "text/html" : "application/json", "Content-Type": "application/json" },
      payload: JSON.stringify(body),
      muteHttpExceptions: true,
    });
  } catch (_error) {
    throw new Error("BROWSERLESS_TRANSPORT_FAILED");
  }
  const status = response.getResponseCode();
  const text = response.getContentText();
  if (status < 200 || status >= 300) {
    let message = text || "request failed";
    try { message = JSON.parse(text)?.error?.message || message; } catch (_error) {}
    message = String(message).split(apiKey).join("[redacted]").replace(/([?&]token=)[^&\s]+/gi, "$1[redacted]").replace(/\s+/g, " ").slice(0, 500);
    throw new Error(`BROWSERLESS_REQUEST_FAILED: ${status} ${message}`);
  }
  if (responseType === "html") return text;
  if (text === "") return undefined;
  try { return JSON.parse(text); } catch (_error) { return text; }
}
function requireBrowserlessInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("BROWSERLESS_INVALID_INPUT: input must be an object");
  return input;
}
function splitBrowserlessRequest(input) {
  const root = requireBrowserlessInput(input);
  let query = {};
  if (Object.prototype.hasOwnProperty.call(root, "query")) {
    if (!root.query || typeof root.query !== "object" || Array.isArray(root.query)) {
      throw new Error("BROWSERLESS_INVALID_INPUT: query must be an object");
    }
    query = { ...root.query };
  }
  delete query.token;
  const body = { ...root };
  delete body.query;
  return { body, query };
}
function hasNonEmptyString(value) {
  return typeof value === "string" && value.length > 0;
}