/**
 * @description Crawl a website via Spider.cloud. POST /crawl.
 * @param {Object} input
 * @param {string} input.url - Starting URL to crawl
 * @param {number} [input.limit] - Maximum number of pages to crawl
 * @param {string} [input.returnFormat] - Output format such as markdown, text, or raw
 * @param {boolean} [input.metadata] - Whether to include page metadata
 * @returns {Array<Object>} Crawled page results
 * @throws {Error} SPIDER_CLOUD_REQUEST_FAILED when input is invalid or Spider.cloud rejects the request
 */
async function crawlWebsite(input) {
  if (!input || typeof input !== "object" || typeof input.url !== "string" || !input.url.trim()) {
    throw new Error("SPIDER_CLOUD_INVALID_INPUT: url must be a non-empty string");
  }
  const body = {
    url: input.url.trim(),
    return_format: typeof input.returnFormat === "string" && input.returnFormat.trim() ? input.returnFormat.trim() : "markdown",
  };
  if (typeof input.limit === "number" && Number.isInteger(input.limit) && input.limit > 0) body.limit = input.limit;
  if (typeof input.metadata === "boolean") body.metadata = input.metadata;
  return spiderCloudRequest("/crawl", body);
}
