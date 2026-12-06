/**
 * @description Deprecated. Schedule mailbox creation. POST /v3/mailboxes/schedule. body is the JSON object sent as the request body: a map of domain id to mailbox arrays.
 * @param {Object} input
 * @param {Object} input.body
 * @param {string} [input.x-workspace-key]
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function scheduleMailboxCreation(input) {
  const req = inputObject(input);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "body", "object");
  return zapmailRequest("/v3/mailboxes/schedule", "POST", { workspaceKey, body: req.body });
}