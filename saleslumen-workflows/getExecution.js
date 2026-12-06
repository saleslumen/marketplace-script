/**
 * @description Gets an execution. GET /v1/{name} where name is workflows/{workflow}/executions/{execution}.
 * @param {Object} input
 * @param {string} input.name Execution resource name.
 * @returns {Object} Execution.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function getExecution(input) {
  return Workflows.getExecution(input);
}