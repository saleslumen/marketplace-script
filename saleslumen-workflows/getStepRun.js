/**
 * @description Gets a step run. GET /v1/{name} where name is workflows/{workflow}/executions/{execution}/stepRuns/{step_run}.
 * @param {Object} input
 * @param {string} input.name Step-run resource name.
 * @returns {Object} StepRun.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function getStepRun(input) {
  return Workflows.getStepRun(input);
}