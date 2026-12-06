/**
 * @description Regenerate a Zap Site. POST /v3/zap-sites/{id}/regenerate.
 * @param {Object} input
 * @param {string} input.id
 * @param {string} [input.x-workspace-key]
 * @param {string} input.notes
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function regenerateZapSite(input) {
  const req = inputObject(input);
  const id = requiredString(req, "id");
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "notes", "string");
  const body = omit(req, ["id", ...requestMetaKeys()]);
  return zapmailRequest(`/v3/zap-sites/${encodeURIComponent(id)}/regenerate`, "POST", { workspaceKey, body });
}