/**
 * @description Purchase high reputation domains. POST /v3/aged-domains/purchase.
 * @param {Object} input
 * @param {string} [input.x-workspace-key]
 * @param {string} input.serviceProvider
 * @param {Array} input.domains
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function purchaseAgedDomains(input) {
  const req = inputObject(input);
  const serviceProvider = readServiceProvider(req, true);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "domains", "array");
  const body = omit(req, ["serviceProvider", "x-workspace-key"]);
  return zapmailRequest("/v3/aged-domains/purchase", "POST", { serviceProvider, workspaceKey, body });
}
