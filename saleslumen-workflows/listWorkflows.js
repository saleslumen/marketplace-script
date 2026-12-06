/**
 * @description Lists workflows. GET /v1/workflows.
 * @param {Object} [input]
 * @param {number} [input.pageSize] Maximum number of workflows to return.
 * @param {string} [input.pageToken] Page token from a previous list response.
 * @param {string} [input.query] Optional display_name substring query per ListWorkflows.
 * @returns {Object} ListWorkflowsResponse with workflows and nextPageToken.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function listWorkflows(input) {
  return Workflows.listWorkflows(input);
}