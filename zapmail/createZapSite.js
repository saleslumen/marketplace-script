/**
 * @description Create a Zap Site. POST /v3/zap-sites.
 * @param {Object} input
 * @param {string} [input.x-workspace-key]
 * @param {string} input.destination_url
 * @param {string} [input.name]
 * @param {string} [input.campaign_context]
 * @param {Array} [input.audience]
 * @param {string} [input.cta_label]
 * @param {string} [input.theme]
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function createZapSite(input) {
  const req = inputObject(input);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "destination_url", "string");
  const body = omit(req, requestMetaKeys());
  return zapmailRequest("/v3/zap-sites", "POST", { workspaceKey, body });
}