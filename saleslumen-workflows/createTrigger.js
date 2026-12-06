/**
 * @description Creates a trigger. POST /v1/{parent}/triggers.
 * @param {Object} input
 * @param {string} input.parent Workflow resource name.
 * @param {Object} input.body Trigger to create.
 * @param {string} [input.triggerId] Optional caller id.
 * @returns {Object} Trigger.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function createTrigger(input) {
  return Workflows.createTrigger(input);
}