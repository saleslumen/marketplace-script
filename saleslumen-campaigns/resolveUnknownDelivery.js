/**
 * @description Resolve an unknown send as sent or retry.
 * @param {Object} input
 * @param {string} input.delivery_id Delivery id.
 * @param {Object} input.body Request body.
 * @param {string} input.body.request_id Idempotency request id.
 * @param {string} input.body.outcome SENT or RETRY.
 * @param {string} input.body.expected_attempt_id Unknown source attempt id.
 * @param {number} input.body.expected_attempt_number Unknown source attempt number, 1 through 3.
 * @returns {Object} UnknownResolutionResult when terminal (HTTP 200) or ResolveUnknownDeliveryAccepted when still unresolved (HTTP 202).
 * @throws {Error} The Campaigns service returned status 400 or higher.
 */
async function resolveUnknownDelivery(input) {
  return Campaigns.resolveUnknownDelivery(input);
}
