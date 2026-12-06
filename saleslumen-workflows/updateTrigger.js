/**
 * @description Updates enabled and the fields of the existing kind. PATCH /v1/{trigger.name}.
 * @param {Object} input
 * @param {string} input["trigger.name"] Trigger resource name.
 * @param {Object} input.body Trigger to update; name identifies the resource.
 * @param {string} [input.updateMask] Fields to update. Only enabled and fields of the existing kind are mutable.
 * @returns {Object} Trigger.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function updateTrigger(input) {
  return Workflows.updateTrigger(input);
}