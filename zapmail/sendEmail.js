/**
 * @description Send Zapbox email. POST /v3/onebox/send-email.
 * @param {Object} input
 * @param {string} [input.workspaceIds]
 * @param {string} [input.serviceProvider] GMAIL or OUTLOOK
 * @param {string} input.account
 * @param {string} input.to
 * @param {string} input.subject
 * @param {string} input.body
 * @param {Array} [input.cc]
 * @param {Array} [input.bcc]
 * @param {string} [input.messageId]
 * @param {string} [input.threadId]
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function sendEmail(input) {
  const req = inputObject(input);
  readZapboxServiceProvider(req, false);
  readWorkspaceIds(req);
  requireField(req, "account", "string");
  requireField(req, "to", "string");
  requireField(req, "subject", "string");
  requireField(req, "body", "string");
  const path = withZapboxQuery("/v3/onebox/send-email", req, []);
  const body = omit(req, requestMetaKeys());
  return zapmailRequest(path, "POST", { body });
}