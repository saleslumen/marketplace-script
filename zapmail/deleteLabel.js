/**
 * @description Delete Zapbox label. POST /v3/onebox/delete-label.
 * @param {Object} input
 * @param {string} [input.workspaceIds]
 * @param {string} [input.serviceProvider] GMAIL or OUTLOOK
 * @param {string} input.account
 * @param {string} input.labelName
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function deleteLabel(input) {
  const req = inputObject(input);
  readZapboxServiceProvider(req, false);
  readWorkspaceIds(req);
  requireField(req, "account", "string");
  requireField(req, "labelName", "string");
  const path = withZapboxQuery("/v3/onebox/delete-label", req, []);
  const body = omit(req, requestMetaKeys());
  return zapmailRequest(path, "POST", { body });
}