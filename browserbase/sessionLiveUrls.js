/**
 * @description Session live URLs. GET /v1/sessions/{id}/debug.
 * @param {Object} input
 * @param {string} input.id
 * @param {number} [input.expiresIn] - Integer seconds from 60 to 21600
 * @returns {Object} debuggerFullscreenUrl, debuggerUrl, pages, and wsUrl
 * @throws {Error} BROWSERBASE_REQUEST_FAILED when id is missing or Browserbase rejects the request
 */
async function sessionLiveUrls(input) {
  const located = requirePathId(input);
  const parts = [];
  if (defined(located.req, "expiresIn")) pushQuery(parts, "expiresIn", requireInteger(located.req.expiresIn, "expiresIn", 60, 21600));
  return browserbaseRequest(`/v1/sessions/${encodeURIComponent(located.id)}/debug${queryString(parts)}`, "GET");
}
