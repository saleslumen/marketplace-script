/**
 * @description Tombstones a trigger. DELETE /v1/{name} where name is workflows/{workflow}/triggers/{trigger}.
 * @param {Object} input
 * @param {string} input.name Trigger resource name.
 * @returns {Object} Trigger.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function deleteTrigger(input) {
  return Workflows.deleteTrigger(input);
}