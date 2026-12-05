const SPIDER_CLOUD_API_BASE = "https://api.spider.cloud";
const CONNECTION_KEY = "spider_cloud";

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
