/**
 * @description Cancels an execution. POST /v1/{name}:cancel.
 * @param {Object} input
 * @param {string} input.name Execution resource name.
 * @param {Object} input.body CancelExecutionBody (empty object).
 * @returns {Object} Execution.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function cancelExecution(input) {
  return Workflows.cancelExecution(input);
}