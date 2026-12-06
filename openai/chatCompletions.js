/**
 * @description Create a chat completion. POST /v1/chat/completions.
 * @param {Object} input OpenAI Chat Completions request body.
 * @returns {Object|string} Unmodified parsed OpenAI success body, or response text.
 * @throws {Error} OPENAI_INVALID_INPUT or OPENAI_REQUEST_FAILED
 * @see https://platform.openai.com/docs/api-reference/chat/create
 */
async function chatCompletions(input) {
  const body = requireOpenAIInput(input);
  if (typeof body.model !== "string" || !body.model || !Array.isArray(body.messages)) {
    throw new Error("OPENAI_INVALID_INPUT: model and messages are required");
  }
  if (body.stream === true) throw new Error("OPENAI_INVALID_INPUT: stream is not supported");
  return openaiRequest("/chat/completions", "post", body);
}
