/**
 * @description Search Zapbox emails. GET /v3/onebox/search-emails.
 * @param {Object} input
 * @param {string} [input.workspaceIds]
 * @param {string} [input.serviceProvider] GMAIL or OUTLOOK
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function searchEmails(input) {
  const req = inputObject(input);
  readZapboxServiceProvider(req, false);
  readWorkspaceIds(req);
  return zapmailRequest(withZapboxQuery("/v3/onebox/search-emails", req, []), "GET");
}