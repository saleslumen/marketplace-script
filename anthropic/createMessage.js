/**
 * @description Create a Message. POST /v1/messages.
 * @param {Object} input Anthropic Messages API request body.
 * @returns {Object|string} Unmodified parsed Anthropic success body, or response text.
 * @throws {Error} ANTHROPIC_INVALID_INPUT or ANTHROPIC_REQUEST_FAILED
 * @see https://platform.claude.com/docs/en/api/messages/create
 */
async function createMessage(input) {
  const body = requireAnthropicRequest(input);
  if (typeof body.model !== "string" || !body.model || !Array.isArray(body.messages) || !Number.isInteger(body.max_tokens) || body.max_tokens < 0) {
    throw new Error("ANTHROPIC_INVALID_INPUT: model, messages, and max_tokens are required");
  }
  return anthropicRequest("/v1/messages", body);
}
