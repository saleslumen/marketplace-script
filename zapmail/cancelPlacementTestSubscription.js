/**
 * @description Cancel Subscription. POST /v3/placement-tests/cancel-subscription.
 * @param {Object} input
 * @param {string} [input.x-workspace-key]
 * @param {string} [input.serviceProvider]
 * @param {string} input.subscriptionId
 * @param {boolean} input.revertCancellation
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function cancelPlacementTestSubscription(input) {
  const req = inputObject(input);
  const serviceProvider = readServiceProvider(req, false);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "subscriptionId", "string");
  requireField(req, "revertCancellation", "boolean");
  const body = omit(req, ["serviceProvider", "x-workspace-key"]);
  return zapmailRequest("/v3/placement-tests/cancel-subscription", "POST", { serviceProvider, workspaceKey, body });
}
