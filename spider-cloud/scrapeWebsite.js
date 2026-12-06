/**
 * @description Scrape a single webpage via Spider.cloud. POST /scrape.
 * @param {Object} input - Spider RequestParams request body (upstream field names).
 * @param {string} input.url - Webpage URL to scrape (required)
 * @returns {Array<Object>} Upstream ScrapeSuccessResponse (one PageResult per element)
 * @throws {Error} SPIDER_CLOUD_REQUEST_FAILED when input is invalid or Spider.cloud rejects the request
 */
async function scrapeWebsite(input) {
  const body = spiderCloudRequestParamsBody(input, {
    requiredField: "url",
    requiredMessage: "url must be a non-empty string",
  });
  return spiderCloudRequest("/scrape", body);
}