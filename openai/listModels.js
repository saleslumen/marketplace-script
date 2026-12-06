/**
 * @description List available models. GET /v1/models.
 * @returns {Object|string} Unmodified parsed OpenAI success body, or response text.
 * @see https://platform.openai.com/docs/api-reference/models/list
 */
async function listModels() {
  return openaiRequest("/models", "get");
}
