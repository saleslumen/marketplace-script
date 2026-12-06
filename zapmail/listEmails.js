/**
 * @description List Zapbox top emails. GET /v3/onebox/top-emails.
 * @param {Object} input
 * @param {string} [input.account]
 * @param {string} [input.folder]
 * @param {number} [input.cursor]
 * @param {number} [input.limit]
 * @param {boolean} [input.includeWarmUp]
 * @param {string} [input.workspaceIds]
 * @param {string} [input.serviceProvider] GMAIL or OUTLOOK
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function listEmails(input) {
  const req = inputObject(input);
  readZapboxServiceProvider(req, false);
  readWorkspaceIds(req);
  return zapmailRequest(withZapboxQuery("/v3/onebox/top-emails", req, ["account", "folder", "cursor", "limit", "includeWarmUp"]), "GET");
}