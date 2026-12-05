/**
 * @description Scrape a single webpage via Spider.cloud. POST /scrape.
 * @param {Object} input
 * @param {string} input.url - Webpage URL to scrape
 * @param {string} [input.returnFormat] - Output format such as markdown, text, or raw
 * @param {boolean} [input.readability] - Whether to apply readability extraction
 * @param {boolean} [input.metadata] - Whether to include page metadata
 * @returns {Object} Scraped page result
 * @throws {Error} SPIDER_CLOUD_REQUEST_FAILED when input is invalid or Spider.cloud rejects the request
 */
async function scrapeWebsite(input) {
  if (!input || typeof input !== "object" || typeof input.url !== "string" || !input.url.trim()) {
    throw new Error("SPIDER_CLOUD_INVALID_INPUT: url must be a non-empty string");
  }
  const body = {
    url: input.url.trim(),
    return_format: typeof input.returnFormat === "string" && input.returnFormat.trim() ? input.returnFormat.trim() : "markdown",
  };
  if (typeof input.readability === "boolean") body.readability = input.readability;
  if (typeof input.metadata === "boolean") body.metadata = input.metadata;
  return spiderCloudRequest("/scrape", body);
}
