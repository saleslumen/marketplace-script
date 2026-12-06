/**
 * @description Lists executions. GET /v1/{parent}/executions.
 * @param {Object} input
 * @param {string} input.parent Workflow resource name.
 * @param {number} [input.pageSize] Maximum number of executions to return.
 * @param {string} [input.pageToken] Page token from a previous list response.
 * @param {string} [input.filter] AIP-160 filter over state, create_time, source.trigger, and revision.
 * @returns {Object} ListExecutionsResponse with executions and nextPageToken.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function listExecutions(input) {
  return Workflows.listExecutions(input);
}