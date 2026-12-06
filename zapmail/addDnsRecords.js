/**
 * @description Add dns records. POST /v3/dns.
 * @param {Object} input
 * @param {string} [input.x-workspace-key]
 * @param {string} [input.serviceProvider]
 * @param {string} input.assignedDomainId
 * @param {Array} input.records
 * @returns {Object|string} Zapmail response body
 * @throws {Error} ZAPMAIL_INVALID_INPUT: <reason> when a required input is missing or invalid
 * @throws {Error} ZAPMAIL_REQUEST_FAILED: <status> <message> when Zapmail returns a non-2xx status
 */
async function addDnsRecords(input) {
  const req = inputObject(input);
  const serviceProvider = readServiceProvider(req, false);
  const workspaceKey = readHeader(req, "x-workspace-key", false);
  requireField(req, "assignedDomainId", "string");
  requireField(req, "records", "array");
  const body = omit(req, ["serviceProvider", "x-workspace-key"]);
  return zapmailRequest("/v3/dns", "POST", { serviceProvider, workspaceKey, body });
}
