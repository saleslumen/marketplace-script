/**
 * @description List Zapbox connected accounts. GET /v3/onebox/connected-accounts.
 * @param {Object} input
 * @param {string} [input.page]
 * @param {string} [input.limit]
 * @param {string} [input.contains]
 * @param {string} [input.tags]
 * @param {string} [input.workspaceIds]
 * @param {string} [input.serviceProvider] GMAIL or OUTLOOK
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function listConnectedAccounts(input) {
  const req = inputObject(input);
  readZapboxServiceProvider(req, false);
  readWorkspaceIds(req);
  return zapmailRequest(withZapboxQuery("/v3/onebox/connected-accounts", req, ["page", "limit", "contains", "tags"]), "GET");
}