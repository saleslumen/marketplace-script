/**
 * @description Lists step runs. GET /v1/{parent}/stepRuns.
 * @param {Object} input
 * @param {string} input.parent Execution resource name.
 * @param {number} [input.pageSize] Maximum number of step runs to return.
 * @param {string} [input.pageToken] Page token from a previous list response.
 * @param {string} [input.filter] AIP-160 filter; only `cycle = N` with decimal N >= 0 is accepted.
 * @returns {Object} ListStepRunsResponse with stepRuns and nextPageToken.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function listStepRuns(input) {
  return Workflows.listStepRuns(input);
}