/**
 * @description Remove domain forwarding. POST /v3/domains/remove-forwarding.
 * @param {Object} input
 * @param {string} [input.x-workspace-key]
 * @param {string} input.domainId
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function removeDomainForwarding(input) {
  const req = inputObject(input);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "domainId", "string");
  const body = omit(req, requestMetaKeys());
  return zapmailRequest("/v3/domains/remove-forwarding", "POST", { workspaceKey, body });
}