/**
 * @description Assign Domain Tag. POST /v3/domains/assign-tag.
 * @param {Object} input
 * @param {string} [input.x-workspace-key]
 * @param {string} [input.serviceProvider]
 * @param {Array} input.tagIds
 * @param {Array} input.domainIds
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function assignDomainTags(input) {
  const req = inputObject(input);
  const serviceProvider = readServiceProvider(req, false);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "tagIds", "array");
  requireField(req, "domainIds", "array");
  const body = omit(req, ["serviceProvider", "x-workspace-key"]);
  return zapmailRequest("/v3/domains/assign-tag", "POST", { serviceProvider, workspaceKey, body });
}
