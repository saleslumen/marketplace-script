/**
 * @description Scan Zap Site destination. POST /v3/zap-sites/scan.
 * @param {Object} input
 * @param {string} input.url
 * @param {string} [input.x-workspace-key]
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function scanZapSite(input) {
  const req = inputObject(input);
  requireField(req, "url", "string");
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  const body = omit(req, requestMetaKeys());
  return zapmailRequest("/v3/zap-sites/scan", "POST", { workspaceKey, body });
}