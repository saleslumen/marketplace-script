/**
 * @description Retrieve All Domains (With filters). POST /v3/domains.
 * @param {Object} input
 * @param {string} [input.status]
 * @param {string} [input.contains]
 * @param {Array} [input.tagIds]
 * @param {string} [input.sortBy]
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function listDomainsWithFilters(input) {
  const req = inputObject(input);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  const body = omit(req, requestMetaKeys());
  return zapmailRequest("/v3/domains", "POST", { workspaceKey, body });
}
