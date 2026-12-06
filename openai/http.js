const OPENAI_API_BASE = "https://api.openai.com/v1";
const OPENAI_CONNECTION_KEY = "openai";

async function openaiRequest(path, method, body) {
  const apiKey = await ConnectionApp.getApiKey(OPENAI_CONNECTION_KEY);
  const options = {
    method,
    headers: { Accept: "application/json", Authorization: `Bearer ${apiKey}` },
    muteHttpExceptions: true,
  };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.payload = JSON.stringify(body);
  }
  const response = await UrlFetchApp.fetch(`${OPENAI_API_BASE}${path}`, options);
  const status = response.getResponseCode();
  const text = response.getContentText();
  if (status < 200 || status >= 300) {
    let message = text || "request failed";
    try { message = JSON.parse(text)?.error?.message || message; } catch (_error) {}
    message = String(message).split(apiKey).join("[redacted]").replace(/Bearer\s+\S+/gi, "Bearer [redacted]").replace(/\s+/g, " ").slice(0, 500);
    const failure = new Error(`OPENAI_REQUEST_FAILED: ${status} ${message}`);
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
    return error && (error.code || error.type) || "";
  } catch (_error) {
    return "";
  }
}

function requireOpenAIInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("OPENAI_INVALID_INPUT: input must be an object");
  return input;
}
