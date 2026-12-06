/**
 * @description Search the web via Spider.cloud. POST /search.
 * @param {Object} input - Spider SearchRequestParams request body (upstream field names).
 * @param {string} input.search - Search query string (required)
 * @returns {Object|Array<Object>} SearchResultsResponse when fetch_page_content is false; CrawlSuccessResponse array when true
 * @throws {Error} SPIDER_CLOUD_REQUEST_FAILED when input is invalid or Spider.cloud rejects the request
 */
async function searchWeb(input) {
  const body = spiderCloudRequestParamsBody(input, {
    requiredField: "search",
    requiredMessage: "search must be a non-empty string",
  });
  return spiderCloudRequest("/search", body);
}