/**
 * @description Deletes a workflow. DELETE /v1/{name}.
 * @param {Object} input
 * @param {string} input.name Workflow resource name.
 * @param {string} [input.etag] Optimistic concurrency token.
 * @param {boolean} [input.force] Delete child resources when no execution is live.
 * @returns {Object} Workflow.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function deleteWorkflow(input) {
  return Workflows.deleteWorkflow(input);
}