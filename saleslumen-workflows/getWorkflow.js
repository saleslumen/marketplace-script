/**
 * @description Gets a workflow. GET /v1/{name} where name is workflows/{workflow}.
 * @param {Object} input
 * @param {string} input.name Workflow resource name.
 * @returns {Object} Workflow.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function getWorkflow(input) {
  return Workflows.getWorkflow(input);
}