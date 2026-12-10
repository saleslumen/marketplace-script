const BRAVE_API_BASE = "https://api.search.brave.com/res";
const CONNECTION_KEY = "brave";
const SAFESEARCH = ["off", "moderate", "strict"];
const UNITS = ["metric", "imperial"];
const SEARCH_COUNTRY = ["AR","AU","AT","BE","BR","CA","CL","DK","FI","FR","DE","GR","HK","IN","ID","IT","JP","KR","MY","MX","NL","NZ","NO","CN","PL","PT","PH","RU","SA","ZA","ES","SE","CH","TW","TR","GB","US","ALL"];
const SEARCH_LANGUAGE = ["ar","eu","bn","bg","ca","zh-hans","zh-hant","hr","cs","da","nl","en","en-gb","et","fi","fr","gl","de","el","gu","he","hi","hu","is","it","ja","jp","kn","ko","lv","lt","ms","ml","mr","nb","pl","pt-br","pt-pt","pa","ro","ru","sr","sk","sl","es","sv","ta","te","th","tr","uk","vi"];
const UI_LANG = ["es-AR","en-AU","de-AT","nl-BE","fr-BE","pt-BR","en-CA","fr-CA","es-CL","da-DK","fi-FI","fr-FR","de-DE","el-GR","zh-HK","en-IN","en-ID","it-IT","ja-JP","ko-KR","en-MY","es-MX","nl-NL","en-NZ","no-NO","zh-CN","pl-PL","en-PH","ru-RU","en-ZA","es-ES","sv-SE","fr-CH","de-CH","zh-TW","tr-TR","en-GB","en-US","es-US"];
const WEB_SEARCH_FIELDS = new Set([
  "q",
  "country",
  "search_lang",
  "ui_lang",
  "count",
  "offset",
  "safesearch",
  "spellcheck",
  "freshness",
  "text_decorations",
  "result_filter",
  "units",
  "goggles_id",
  "goggles",
  "extra_snippets",
  "enable_rich_callback",
  "include_fetch_metadata",
  "operators",
  "operators_fallback",
]);
const WEB_SEARCH_HEADERS = new Set([
  "x-loc-lat",
  "x-loc-long",
  "x-loc-timezone",
  "x-loc-city",
  "x-loc-state",
  "x-loc-state-name",
  "x-loc-country",
  "x-loc-postal-code",
  "api-version",
  "accept",
  "cache-control",
  "user-agent",
]);
const allowedWebSearchKey = (key) => WEB_SEARCH_FIELDS.has(key) || WEB_SEARCH_HEADERS.has(key);
const invalid = (reason) => {
  throw new Error(`BRAVE_INVALID_INPUT: ${reason}`);
};
const defined = (value) => value !== undefined && value !== null;
const requireObject = (input) => {
  if (!input || typeof input !== "object" || Array.isArray(input)) invalid("input must be an object");
  return input;
};
const requireString = (name, value, min, max) => {
  if (typeof value !== "string") invalid(`${name} must be a string`);
  if (min !== undefined && value.length < min) invalid(`${name} must be at least ${min} characters`);
  if (max !== undefined && value.length > max) invalid(`${name} must be at most ${max} characters`);
  return value;
};
const requireInteger = (name, value, min, max) => {
  if (typeof value !== "number" || !Number.isInteger(value)) invalid(`${name} must be an integer`);
  if (value < min || value > max) invalid(`${name} must be an integer from ${min} to ${max}`);
  return value;
};
const requireNumber = (name, value, min, max) => {
  if (typeof value !== "number" || !Number.isFinite(value)) invalid(`${name} must be a number`);
  if (value < min || value > max) invalid(`${name} must be a number from ${min} to ${max}`);
  return value;
};
const requireBoolean = (name, value) => {
  if (typeof value !== "boolean") invalid(`${name} must be a boolean`);
  return value;
};
const requireEnum = (name, value, allowed) => {
  if (!allowed.includes(value)) invalid(`${name} must be ${allowed.join(", ")}`);
  return value;
};
const requireOpenApiEnum = (name, value, allowed) => {
  if (typeof value !== "string" || !allowed.includes(value)) invalid(`${name} must be a supported ${name} value`);
  return value;
};
const requireStringArray = (name, value) => {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) invalid(`${name} must be an array of strings`);
  return value;
};
const validateResultFilter = (value) => {
  if (typeof value === "string") return value;
  return requireStringArray("result_filter", value);
};
const validateGoggles = (value) => {
  if (typeof value === "string") return value;
  const items = requireStringArray("goggles", value);
  if (items.length > 3) invalid("goggles must contain at most 3 items");
  return items;
};
const validateWebSearchField = (name, value) => {
  if (name === "q") return requireString("q", value, 1, 600);
  if (name === "country") return requireOpenApiEnum("country", value, SEARCH_COUNTRY);
  if (name === "search_lang") return requireOpenApiEnum("search_lang", value, SEARCH_LANGUAGE);
  if (name === "ui_lang") return requireOpenApiEnum("ui_lang", value, UI_LANG);
  if (name === "freshness" || name === "goggles_id") {
    return requireString(name, value);
  }
  if (name === "count") return requireInteger("count", value, 1, 20);
  if (name === "offset") return requireInteger("offset", value, 0, 9);
  if (name === "safesearch") return requireEnum("safesearch", value, SAFESEARCH);
  if (name === "units") return requireEnum("units", value, UNITS);
  if (
    name === "spellcheck" ||
    name === "text_decorations" ||
    name === "extra_snippets" ||
    name === "enable_rich_callback" ||
    name === "include_fetch_metadata" ||
    name === "operators" ||
    name === "operators_fallback"
  ) {
    return requireBoolean(name, value);
  }
  if (name === "result_filter") return validateResultFilter(value);
  if (name === "goggles") return validateGoggles(value);
  invalid(`${name} is invalid`);
};
const validateWebSearchHeader = (name, value) => {
  if (name === "x-loc-lat") return requireNumber("x-loc-lat", value, -90, 90);
  if (name === "x-loc-long") return requireNumber("x-loc-long", value, -180, 180);
  if (
    name === "x-loc-timezone" ||
    name === "x-loc-city" ||
    name === "x-loc-state" ||
    name === "x-loc-state-name" ||
    name === "x-loc-country" ||
    name === "x-loc-postal-code" ||
    name === "api-version" ||
    name === "accept" ||
    name === "cache-control" ||
    name === "user-agent"
  ) {
    return requireString(name, value, 1);
  }
  invalid(`${name} is invalid`);
};
const buildWebSearchInput = (input) => {
  const req = requireObject(input);
  const params = {};
  const headers = {};
  Object.keys(req).forEach((key) => {
    if (!allowedWebSearchKey(key)) invalid(`${key} is not a parameter`);
    const value = req[key];
    if (!defined(value)) return;
    if (WEB_SEARCH_HEADERS.has(key)) headers[key] = validateWebSearchHeader(key, value);
    else params[key] = validateWebSearchField(key, value);
  });
  if (typeof params.q !== "string") invalid("q is required");
  return { params, headers };
};
const pushQuery = (parts, key, value) => {
  parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
};
const buildWebSearchQuery = (params) => {
  const parts = [];
  const ordered = [
    "q",
    "country",
    "search_lang",
    "ui_lang",
    "count",
    "offset",
    "safesearch",
    "spellcheck",
    "freshness",
    "text_decorations",
    "result_filter",
    "units",
    "goggles_id",
    "goggles",
    "extra_snippets",
    "enable_rich_callback",
    "include_fetch_metadata",
    "operators",
    "operators_fallback",
  ];
  ordered.forEach((key) => {
    if (!Object.prototype.hasOwnProperty.call(params, key)) return;
    const value = params[key];
    if (key === "result_filter" || key === "goggles") {
      if (Array.isArray(value)) value.forEach((item) => pushQuery(parts, key, item));
      else pushQuery(parts, key, value);
      return;
    }
    if (typeof value === "boolean") {
      pushQuery(parts, key, value);
      return;
    }
    pushQuery(parts, key, value);
  });
  return parts.length ? `?${parts.join("&")}` : "";
};
const braveHeaderMap = (headers) => {
  const out = {};
  Object.entries(headers || {}).forEach(([key, value]) => {
    out[key] = String(value);
  });
  return out;
};
const braveFailureMessage = (text, apiKey) => {
  const raw = typeof text === "string" ? text.trim() : "";
  let message = "";
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const error = parsed.error;
        if (error && typeof error === "object" && typeof error.detail === "string" && error.detail.trim()) {
          message = error.detail.trim();
        } else if (typeof parsed.message === "string" && parsed.message.trim()) {
          message = parsed.message.trim();
        }
      }
    } catch (_error) {
      message = raw;
    }
    if (!message) message = raw;
  }
  if (!message) message = "request failed";
  const token = typeof apiKey === "string" ? apiKey : "";
  if (token) message = message.split(token).join("[redacted]");
  return message.length > 500 ? message.slice(0, 500) : message;
};
const braveRequest = async (path, method, options) => {
  const apiKey = await ConnectionApp.getApiKey(CONNECTION_KEY);
  const request = options || {};
  const headers = {
    Accept: request.headers && request.headers.accept ? request.headers.accept : "application/json",
    "X-Subscription-Token": apiKey,
    ...braveHeaderMap(request.headers),
  };
  if (headers.accept) {
    headers.Accept = headers.accept;
    delete headers.accept;
  }
  const fetchOptions = { method, headers, muteHttpExceptions: true };
  if (request.body !== undefined) {
    headers["Content-Type"] = "application/json";
    fetchOptions.payload = JSON.stringify(request.body);
  }
  const response = await UrlFetchApp.fetch(`${BRAVE_API_BASE}${path}${request.query || ""}`, fetchOptions);
  const status = response.getResponseCode();
  const text = response.getContentText();
  if (status < 200 || status >= 300) throw new Error(`BRAVE_REQUEST_FAILED: ${status} ${braveFailureMessage(text, apiKey)}`);
  if (!String(text || "").trim()) return undefined;
  try {
    return JSON.parse(text);
  } catch (_error) {
    throw new Error("BRAVE_INVALID_RESPONSE: expected JSON");
  }
};