/**
 * @description Search the web via Spider.cloud. POST /search.
 * @param {Object} input
 * @param {string} input.search - Search query string
 * @param {number} [input.limit] - Maximum number of search results
 * @param {boolean} [input.fetchPageContent] - Whether to fetch full content for each result
 * @returns {Object} Search results
 * @throws {Error} SPIDER_CLOUD_REQUEST_FAILED when input is invalid or Spider.cloud rejects the request
 */
async function searchWeb(input) {
  if (!input || typeof input !== "object" || typeof input.search !== "string" || !input.search.trim()) {
    throw new Error("SPIDER_CLOUD_INVALID_INPUT: search must be a non-empty string");
  }
  const body = {
    search: input.search.trim(),
  };
  if (typeof input.limit === "number" && Number.isInteger(input.limit) && input.limit > 0) body.limit = input.limit;
  if (typeof input.fetchPageContent === "boolean") body.fetch_page_content = input.fetchPageContent;
  return spiderCloudRequest("/search", body);
}
