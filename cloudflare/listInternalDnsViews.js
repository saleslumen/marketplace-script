/**
 * @description List internal DNS views. GET /accounts/{account_id}/dns_settings/views. Nested filters use dotted query keys, for example name.exact.
 * @param {Object} input
 * @param {string} input.account_id
 * @param {string} [input.direction]
 * @param {string} [input.match]
 * @param {Object} [input.name]
 * @param {string} [input.order]
 * @param {number} [input.page]
 * @param {number} [input.per_page]
 * @param {string} [input.zone_id]
 * @param {string} [input.zone_name]
 * @returns {Object} Cloudflare response body
 * @throws {Error} CLOUDFLARE_INVALID_INPUT: <reason> when a required input is missing
 * @throws {Error} CLOUDFLARE_REQUEST_FAILED: <status> <first error message> when Cloudflare returns a non-2xx status
 */
async function listInternalDnsViews(input) {
  const req = inputObject(input);
  const accountId = requiredString(req, "account_id");
  return cloudflareRequest(withQuery(`/accounts/${encodeURIComponent(accountId)}/dns_settings/views`, req, LIST_INTERNAL_DNS_VIEW_QUERY), "GET");
}
