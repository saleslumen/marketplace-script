/**
 * @description Extract content from a page using CSS selectors. POST /scrape.
 * @param {Object} input Browserless scrape request: documented JSON body fields plus optional `query` for upstream query parameters.
 * @returns {Object|Array|string} Unmodified parsed JSON response body, or response text.
 * @throws {Error} BROWSERLESS_INVALID_INPUT, BROWSERLESS_NOT_CONFIGURED, or BROWSERLESS_REQUEST_FAILED
 * @see https://docs.browserless.io/open-api/scrape
 */
async function scrape(input) {
  const { body, query } = splitBrowserlessRequest(input);
  if ((!hasNonEmptyString(body.url) && !hasNonEmptyString(body.html)) || !Array.isArray(body.elements)) {
    throw new Error("BROWSERLESS_INVALID_INPUT: url or html and elements are required");
  }
  return browserlessRequest("/scrape", body, query, "json");
}