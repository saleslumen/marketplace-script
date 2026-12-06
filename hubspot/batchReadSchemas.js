/**
 * @description Retrieve multiple custom object schemas in a batch request. POST /crm-object-schemas/{apiVersion}/schemas/batch/read.
 * @param {Object} input
 * @param {boolean} input.includeAssociationDefinitions
 * @param {boolean} input.includeAuditMetadata
 * @param {boolean} input.includePropertyDefinitions
 * @param {string[]} input.inputs
 * @returns {Object} HubSpot response body. An empty 2xx body returns no value.
 * @throws {Error} HUBSPOT_INVALID_INPUT: <reason> when a required input is missing
 * @throws {Error} HUBSPOT_NOT_CONFIGURED when apiVersion is invalid
 * @throws {Error} AUTH_NOT_CONNECTED when HubSpot is not connected
 * @throws {Error} HUBSPOT_REQUEST_FAILED when HubSpot returns a non-2xx status
 */
async function batchReadSchemas(input) {
  const req = inputObject(input);
  requiredBoolean(req, "includeAssociationDefinitions");
  requiredBoolean(req, "includeAuditMetadata");
  requiredBoolean(req, "includePropertyDefinitions");
  req.inputs = requiredArray(req, "inputs").map((item, index) => {
    if (typeof item !== "string" || !item.trim()) throw new Error(`HUBSPOT_INVALID_INPUT: inputs[${index}] is required`);
    return item.trim();
  });
  return requestJson(`/crm-object-schemas/${configuredApiVersion()}/schemas/batch/read`, "POST", bodyFrom(req, []));
}
