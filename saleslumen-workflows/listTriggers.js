/**
 * @description Lists triggers. GET /v1/{parent}/triggers.
 * @param {Object} input
 * @param {string} input.parent Workflow resource name.
 * @param {number} [input.pageSize] Maximum number of triggers to return.
 * @param {string} [input.pageToken] Page token from a previous list response.
 * @param {boolean} [input.showDeleted] Include tombstoned triggers.
 * @returns {Object} ListTriggersResponse with triggers and nextPageToken.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function listTriggers(input) {
  return Workflows.listTriggers(input);
}