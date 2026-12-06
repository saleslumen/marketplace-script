const SPIDER_CLOUD_API_BASE = "https://api.spider.cloud";
const CONNECTION_KEY = "spider_cloud";

function requireSpiderCloudObject(input, message) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error(`SPIDER_CLOUD_INVALID_INPUT: ${message}`);
  }
  return input;
}

function spiderCloudRequestParamsBody(input, options) {
  const { requiredField, requiredMessage } = options;
  requireSpiderCloudObject(input, requiredMessage);
  const requiredValue = input[requiredField];
  if (typeof requiredValue !== "string" || !requiredValue.trim()) {
    throw new Error(`SPIDER_CLOUD_INVALID_INPUT: ${requiredMessage}`);
  }
  const body = {};
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined) continue;
    body[key] = value;
  }
  body[requiredField] = requiredValue.trim();
  return body;
}

async function spiderCloudRequest(path, body) {
  const apiKey = await ConnectionApp.getApiKey(CONNECTION_KEY);
  const response = await UrlFetchApp.fetch(`${SPIDER_CLOUD_API_BASE}${path}`, {
    method: "post",
    contentType: "application/json",
    muteHttpExceptions: true,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
    },
    payload: JSON.stringify(body),
  });
  const status = response.getResponseCode();
  const text = response.getContentText();
  let parsed;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }
  if (status < 200 || status >= 300) {
    throw new Error(`SPIDER_CLOUD_REQUEST_FAILED (${status}): ${typeof parsed === "string" ? parsed : JSON.stringify(parsed)}`);
  }
  return parsed;
}