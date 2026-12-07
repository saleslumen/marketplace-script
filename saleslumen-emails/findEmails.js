/**
 * @description Start email discovery for a person at a domain (POST /v1/tools:discover).
 * @param {Object} input
 * @param {Object} input.body Discover start request.
 * @param {string} input.body.domain Target domain.
 * @param {string} input.body.name Person name.
 * @param {string} input.body.request_id Caller-supplied idempotency key.
 * @returns {Object} Discover Operation. Pending: `name` (`operations/{uuid}`) and `done` false. Terminal: `done` true with `response` (`response.status` `success` or `not_found`) or `error`.
 * @throws {Error} The Emails service returned status 400 or higher.
 */
async function findEmails(input) {
  return Emails.findEmails(input);
}
