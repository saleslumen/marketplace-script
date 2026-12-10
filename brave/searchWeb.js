/**
 * @description Search the web. GET /v1/web/search. https://api-dashboard.search.brave.com/documentation/services/web-search
 * @param {Object} input Brave WebSearchParameters query fields and optional location or request headers (`x-loc-*`, `api-version`, `accept`, `cache-control`, `user-agent`).
 * @param {string} input.q The search query (1–600 characters).
 * @returns {Object} Brave WebSearchApiResponse JSON body.
 * @throws {Error} BRAVE_INVALID_INPUT when input is invalid.
 * @throws {Error} BRAVE_REQUEST_FAILED when Brave returns a non-2xx response.
 */
async function searchWeb(input) {
  const { params, headers } = buildWebSearchInput(input);
  const query = buildWebSearchQuery(params);
  return braveRequest("/v1/web/search", "GET", { query, headers });
}