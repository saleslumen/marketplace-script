/**
 * @description Deploy a Zap Site. POST /v3/zap-sites/{id}/deploy.
 * @param {Object} input
 * @param {string} input.id
 * @param {string} [input.x-workspace-key]
 * @param {Array} input.domainIds
 * @param {boolean} input.indexing
 * @param {boolean} input.tracking
 * @param {boolean} input.form_enabled
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function deployZapSite(input) {
  const req = inputObject(input);
  const id = requiredString(req, "id");
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "domainIds", "array");
  requireField(req, "indexing", "boolean");
  requireField(req, "tracking", "boolean");
  requireField(req, "form_enabled", "boolean");
  const body = omit(req, ["id", ...requestMetaKeys()]);
  return zapmailRequest(`/v3/zap-sites/${encodeURIComponent(id)}/deploy`, "POST", { workspaceKey, body });
}