/**
 * @description Download Zapbox attachment. POST /v3/onebox/download-attachment.
 * @param {Object} input
 * @param {string} [input.workspaceIds]
 * @param {string} [input.serviceProvider] GMAIL or OUTLOOK
 * @param {string} input.attachmentId
 * @param {string} input.provider
 * @param {string} input.messageId
 * @param {string} input.account
 * @param {string} input.filename
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function downloadAttachment(input) {
  const req = inputObject(input);
  readZapboxServiceProvider(req, false);
  readWorkspaceIds(req);
  requireField(req, "attachmentId", "string");
  requireField(req, "provider", "string");
  requireField(req, "messageId", "string");
  requireField(req, "account", "string");
  requireField(req, "filename", "string");
  const path = withZapboxQuery("/v3/onebox/download-attachment", req, []);
  const body = omit(req, requestMetaKeys());
  return zapmailRequest(path, "POST", { body });
}