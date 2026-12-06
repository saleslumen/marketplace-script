/**
 * @description Crawl a website via Spider.cloud. POST /crawl.
 * @param {Object} input - Spider RequestParams request body (upstream field names).
 * @param {string} input.url - Starting URL to crawl (required)
 * @returns {Array<Object>} Upstream CrawlSuccessResponse (one PageResult per page)
 * @throws {Error} SPIDER_CLOUD_REQUEST_FAILED when input is invalid or Spider.cloud rejects the request
 */
async function crawlWebsite(input) {
  const body = spiderCloudRequestParamsBody(input, {
    requiredField: "url",
    requiredMessage: "url must be a non-empty string",
  });
  return spiderCloudRequest("/crawl", body);
}