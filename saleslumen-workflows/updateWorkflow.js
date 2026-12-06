/**
 * @description Updates a workflow display name. PATCH /v1/{workflow.name}.
 * @param {Object} input
 * @param {string} input["workflow.name"] Workflow resource name.
 * @param {Object} input.body Workflow fields to update; name identifies the resource.
 * @param {string} [input.updateMask] Fields to update. Only display_name is mutable.
 * @returns {Object} Workflow.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function updateWorkflow(input) {
  return Workflows.updateWorkflow(input);
}