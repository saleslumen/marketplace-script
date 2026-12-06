/**
 * @description Retry creation of failed mailboxes. PUT /v3/mailboxes/retry-failed.
 * @param {Object} input
 * @param {Array} input.domainIds
 * @param {string} [input.x-workspace-key]
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function retryFailedMailboxes(input) {
  const req = inputObject(input);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "domainIds", "array");
  const body = omit(req, requestMetaKeys());
  return zapmailRequest("/v3/mailboxes/retry-failed", "PUT", { workspaceKey, body });
}