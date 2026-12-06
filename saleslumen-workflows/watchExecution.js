/**
 * @description Observes the latest committed execution snapshot until terminal. GET /v1/{name}:watch (text/event-stream).
 * @param {Object} input
 * @param {string} input.name Execution resource name.
 * @returns {string} SSE stream body when content-type is not JSON; otherwise parsed per platform helper.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function watchExecution(input) {
  return Workflows.watchExecution(input);
}