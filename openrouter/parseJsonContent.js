/**
 * @description Parse one JSON object from a completion message content string.
 * @param {{ content: string }} input
 * @returns {object} Parsed JSON object.
 */
function parseJsonContent(input) {
  if (!input || typeof input.content !== "string") {
    throw new Error("PARSE_JSON_INVALID_INPUT: content must be a JSON string.");
  }
  const text = input.content.trim();
  if (!text) {
    throw new Error("PARSE_JSON_INVALID_INPUT: content must not be empty.");
  }
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("PARSE_JSON_INVALID_INPUT: content must be a JSON object.");
    }
    return parsed;
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "PARSE_JSON_INVALID_INPUT: content is not valid JSON.");
  }
}