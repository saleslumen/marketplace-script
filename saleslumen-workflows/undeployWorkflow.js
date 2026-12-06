/**
 * @description Clears the serving revision. POST /v1/{name}:undeploy.
 * @param {Object} input
 * @param {string} input.name Workflow resource name.
 * @param {Object} input.body UndeployWorkflowBody with optional etag.
 * @returns {Object} Workflow.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function undeployWorkflow(input) {
  return Workflows.undeployWorkflow(input);
}