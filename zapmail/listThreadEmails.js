/**
 * @description Get Zapbox thread messages. GET /v3/onebox/thread-emails.
 * @param {Object} input
 * @param {string} input.threadId
 * @param {string} [input.workspaceIds]
 * @param {string} [input.serviceProvider] GMAIL or OUTLOOK
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function listThreadEmails(input) {
  const req = inputObject(input);
  requireField(req, "threadId", "string");
  readZapboxServiceProvider(req, false);
  readWorkspaceIds(req);
  return zapmailRequest(withZapboxQuery("/v3/onebox/thread-emails", req, ["threadId"]), "GET");
}