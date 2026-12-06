/**
 * @description View API usage stats and rate limits. POST /usage_stats/api_usage_stats. https://docs.apollo.io/reference/view-api-usage-stats
 * @param {Object} [input]
 * @param {string[]} [input.endpoints[]] Limit stats to specific API endpoints.
 * @returns {Object} Apollo response body.
 * @throws {Error} APOLLO_INVALID_INPUT when input is not an object or a provided value has the wrong type.
 * @throws {Error} APOLLO_REQUEST_FAILED: <status> <message> when Apollo returns a non-2xx response.
 */
async function getApiUsageStats(input) {
  const req = input === undefined ? {} : requireObject(input);
  const query = pickFields(req, [["endpoints[]", "string[]"]]);
  return apolloRequest(`/usage_stats/api_usage_stats${buildQuery(query)}`, "POST");
}