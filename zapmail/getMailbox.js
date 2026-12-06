/**
 * @description Get Mailbox Details by ID. GET /v3/mailboxes.
 * @param {Object} input
 * @param {string} input.id
 * @param {string} [input.x-workspace-key]
 * @param {string} [input.serviceProvider]
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function getMailbox(input) {
  const req = inputObject(input);
  requireField(req, "id", "string");
  const serviceProvider = readServiceProvider(req, false);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  return zapmailRequest(withQuery("/v3/mailboxes", req, ["id"]), "GET", { serviceProvider, workspaceKey });
}
