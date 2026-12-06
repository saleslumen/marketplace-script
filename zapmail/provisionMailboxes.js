/**
 * @description Provision mailboxes. POST /v3/mailboxes/provision.
 * @param {Object} input
 * @param {string} [input.x-workspace-key]
 * @param {Array} input.domains
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function provisionMailboxes(input) {
  const req = inputObject(input);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "domains", "array");
  const body = omit(req, requestMetaKeys());
  return zapmailRequest("/v3/mailboxes/provision", "POST", { workspaceKey, body });
}