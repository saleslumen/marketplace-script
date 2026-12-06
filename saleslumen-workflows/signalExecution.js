/**
 * @description Delivers a typed signal to an execution. POST /v1/{name}:signal.
 * @param {Object} input
 * @param {string} input.name Execution resource name.
 * @param {Object} input.body SignalExecutionBody with required signal and payload.
 * @param {string} input.body.signal Declared signal name.
 * @param {*} input.body.payload Signal payload.
 * @param {string} [input.body.requestId] Idempotency key.
 * @param {string} [input.body.targetStepRun] Open signal wait to resolve.
 * @param {string} [input.body.executionUid] Observed execution UID when targeting a step run.
 * @param {Object} [input.body.start] ExecutionStart to create then deliver when absent.
 * @returns {Object} Execution.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function signalExecution(input) {
  return Workflows.signalExecution(input);
}