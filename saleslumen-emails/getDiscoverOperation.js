/**
 * @description Read-only discover operation status (GET /v1/operations/{operation_id}).
 * @param {Object} input
 * @param {string} input.operation_id Discover operation UUID from `findEmails` `name` (`operations/{uuid}`).
 * @returns {Object} Discover Operation (`done` false while pending; when `done` true, `response` with `status` `success` or `not_found`, or `error`).
 * @throws {Error} The Emails service returned status 400 or higher.
 */
async function getDiscoverOperation(input) {
  return Emails.getDiscoverOperation(input);
}
