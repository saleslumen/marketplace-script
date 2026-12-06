/**
 * @description Upgrade existing subscription. POST /v3/subscriptions/upgrade.
 * @param {Object} input
 * @param {string} [input.x-workspace-key]
 * @param {string} [input.serviceProvider]
 * @param {string} input.lookupKey
 * @param {string} input.subscriptionId
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function upgradeSubscription(input) {
  const req = inputObject(input);
  const serviceProvider = readServiceProvider(req, false);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "lookupKey", "string");
  requireField(req, "subscriptionId", "string");
  const body = omit(req, ["serviceProvider", "x-workspace-key"]);
  return zapmailRequest("/v3/subscriptions/upgrade", "POST", { serviceProvider, workspaceKey, body });
}
