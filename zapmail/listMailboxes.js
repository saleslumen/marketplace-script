/**
 * @description List Mailboxes. POST /v3/mailboxes/list.
 * @param {Object} input
 * @param {string} [input.page]
 * @param {string} [input.limit]
 * @param {string} [input.contains]
 * @param {string} [input.x-workspace-key]
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function listMailboxes(input) {
  const req = inputObject(input);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  const path = withQuery("/v3/mailboxes/list", req, ["page", "limit"]);
  const body = omit(req, [...requestMetaKeys(), "page", "limit", "domainName"]);
  return zapmailRequest(path, "POST", { workspaceKey, body });
}