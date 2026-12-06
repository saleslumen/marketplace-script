/**
 * @description Lists the closed trigger event catalog. GET /v1/triggerEventTypes.
 * @param {Object} [input]
 * @param {number} [input.pageSize] Maximum number of event types to return.
 * @param {string} [input.pageToken] Page token from a previous list response.
 * @returns {Object} ListTriggerEventTypesResponse with triggerEventTypes and nextPageToken.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function listTriggerEventTypes(input) {
  return Workflows.listTriggerEventTypes(input);
}