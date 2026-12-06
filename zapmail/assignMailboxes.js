/**
 * @description Assign new mailboxes to domains. POST /v3/mailboxes. body is the JSON object sent as the request body: a map of domain id to mailbox arrays.
 * @param {Object} input
 * @param {string} [input.x-workspace-key]
 * @param {Object} input.body
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function assignMailboxes(input) {
  const req = inputObject(input);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "body", "object");
  return zapmailRequest("/v3/mailboxes", "POST", { workspaceKey, body: req.body });
}