/**
 * @description Creates a workflow. POST /v1/workflows.
 * @param {Object} input
 * @param {Object} input.body Workflow resource to create.
 * @param {string} [input.workflowId] Optional caller id.
 * @returns {Object} Workflow.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function createWorkflow(input) {
  return Workflows.createWorkflow(input);
}