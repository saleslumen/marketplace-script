/**
 * @description Creates an execution. POST /v1/{parent}/executions.
 * @param {Object} input
 * @param {string} input.parent Workflow resource name.
 * @param {Object} input.body Execution to create.
 * @param {string} [input.executionId] Caller-chosen execution id. Unset allocates a server UUID.
 * @param {string} [input.requestId] Idempotency key.
 * @returns {Object} Execution.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function createExecution(input) {
  return Workflows.createExecution(input);
}