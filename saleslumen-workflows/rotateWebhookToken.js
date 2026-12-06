/**
 * @description Rotates the webhook token and returns the trigger with webhook_url set. POST /v1/{name}:rotateWebhookToken.
 * @param {Object} input
 * @param {string} input.name Trigger resource name.
 * @param {Object} input.body RotateWebhookTokenBody (empty object).
 * @returns {Object} Trigger.
 * @throws {Error} The Workflows service returned status 400 or higher.
 */
async function rotateWebhookToken(input) {
  return Workflows.rotateWebhookToken(input);
}