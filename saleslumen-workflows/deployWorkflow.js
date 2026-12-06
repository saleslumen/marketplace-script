/**
 * @description Deploys a revision as the serving revision. POST /v1/{name}:deploy.
 * @param {Object} input
 * @param {string} input.name Workflow resource name.
 * @param {Object} input.body DeployWorkflowBody with required revision and optional etag.
 * @returns {Object} Workflow.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function deployWorkflow(input) {
  return Workflows.deployWorkflow(input);
}