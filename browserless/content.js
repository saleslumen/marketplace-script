/**
 * @description Render a page and return its HTML. POST /content.
 * @param {Object} input Browserless content request: documented JSON body fields plus optional `query` for upstream query parameters.
 * @returns {string} Rendered HTML response body.
 * @throws {Error} BROWSERLESS_INVALID_INPUT, BROWSERLESS_NOT_CONFIGURED, or BROWSERLESS_REQUEST_FAILED
 * @see https://docs.browserless.io/open-api/chromium-content
 */
async function content(input) {
  const { body, query } = splitBrowserlessRequest(input);
  if (!hasNonEmptyString(body.url) && !hasNonEmptyString(body.html)) {
    throw new Error("BROWSERLESS_INVALID_INPUT: url or html is required");
  }
  return browserlessRequest("/content", body, query, "html");
}