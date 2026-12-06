/**
 * @description Lists revisions. GET /v1/{parent}/revisions.
 * @param {Object} input
 * @param {string} input.parent Workflow resource name.
 * @param {number} [input.pageSize] Maximum number of revisions to return.
 * @param {string} [input.pageToken] Page token from a previous list response.
 * @returns {Object} ListRevisionsResponse with revisions and nextPageToken.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function listRevisions(input) {
  return Workflows.listRevisions(input);
}