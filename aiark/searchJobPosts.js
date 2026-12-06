/**
 * @description Search job posts. POST /v1/job-posts.
 * @param {Object} input
 * @param {Object} [input.job]
 * @param {Object} [input.company]
 * @param {number} input.page - Zero-based page.
 * @param {number} input.size - Integer from 1 to 100.
 * @returns {Object} AI Ark response body
 * @throws {Error} AIARK_INVALID_INPUT when a required input is missing or invalid
 * @throws {Error} AIARK_REQUEST_FAILED: <status> <message> when AI Ark rejects the request
 */
async function searchJobPosts(input) {
  return aiarkRequest("/v1/job-posts", "POST", requireSearchBody(input, 1, 100));
}