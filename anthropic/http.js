const ANTHROPIC_API_BASE = "https://api.anthropic.com";
const ANTHROPIC_CONNECTION_KEY = "anthropic";
const ANTHROPIC_API_VERSION = "2026-10-21";

async function anthropicRequest(path, body, method = "post") {
  const apiKey = await ConnectionApp.getApiKey(ANTHROPIC_CONNECTION_KEY);
  let response;
  try {
    const options = {
      method,
      headers: {
        Accept: "application/json",
        "anthropic-version": ANTHROPIC_API_VERSION,
        "x-api-key": apiKey,
      },
      muteHttpExceptions: true,
    };
    if (body !== undefined) {
      options.headers["Content-Type"] = "application/json";
      options.payload = JSON.stringify(body);
    }
    response = await UrlFetchApp.fetch(`${ANTHROPIC_API_BASE}${path}`, options);
  } catch (_error) {
    throw new Error("ANTHROPIC_TRANSPORT_FAILED");
  }
  const status = response.getResponseCode();
  const text = response.getContentText();
  if (status < 200 || status >= 300) {
    let message = text || "request failed";
    try { message = JSON.parse(text)?.error?.message || message; } catch (_error) {}
    message = String(message).split(apiKey).join("[redacted]").replace(/x-api-key\s*[:=]\s*\S+/gi, "x-api-key: [redacted]").replace(/\s+/g, " ").slice(0, 500);
    const failure = new Error(`ANTHROPIC_REQUEST_FAILED: ${status} ${message}`);
    failure.providerCode = providerErrorCode(text);
    throw failure;
  }
  if (text === "") return undefined;
  try { return JSON.parse(text); } catch (_error) { return text; }
}

function providerErrorCode(text) {
  try {
    const body = JSON.parse(text);
    const error = body && body.error;
    return error && (error.type || error.code) || "";
  } catch (_error) {
    return "";
  }
}

function requireAnthropicRequest(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("ANTHROPIC_INVALID_INPUT: input must be an object");
  if (input.stream === true) throw new Error("ANTHROPIC_INVALID_INPUT: stream is not supported");
  return input;
}
