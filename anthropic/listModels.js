/**
 * @description List available models. GET /v1/models.
 * @param {Object} [input]
 * @param {string} [input.after_id] Return models after this cursor.
 * @param {string} [input.before_id] Return models before this cursor.
 * @param {string[]} [input.lifecycle] Filter by lifecycle: active, deprecated, or retired.
 * @param {number} [input.limit] Number of models to return, from 1 to 1000.
 * @returns {Object|string} Unmodified parsed Anthropic success body, or response text.
 * @throws {Error} ANTHROPIC_INVALID_INPUT or ANTHROPIC_REQUEST_FAILED
 * @see https://platform.claude.com/docs/en/api/models/list
 */
async function listModels(input = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("ANTHROPIC_INVALID_INPUT: input must be an object");
  const query = [];
  for (const key of Object.keys(input)) {
    if (!["after_id", "before_id", "lifecycle", "limit"].includes(key)) throw new Error(`ANTHROPIC_INVALID_INPUT: unsupported query field ${key}`);
    const value = input[key];
    if (["after_id", "before_id"].includes(key) && (typeof value !== "string" || !value)) throw new Error(`ANTHROPIC_INVALID_INPUT: ${key} must be a non-empty string`);
    if (key === "limit" && (!Number.isInteger(value) || value < 1 || value > 1000)) throw new Error("ANTHROPIC_INVALID_INPUT: limit must be an integer from 1 to 1000");
    if (key === "lifecycle" && (!Array.isArray(value) || value.length > 3 || value.some((item) => !["active", "deprecated", "retired"].includes(item)))) {
      throw new Error("ANTHROPIC_INVALID_INPUT: lifecycle must contain up to three documented lifecycle values");
    }
    for (const item of Array.isArray(value) ? value : [value]) query.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(item))}`);
  }
  return anthropicRequest(`/v1/models${query.length ? `?${query.join("&")}` : ""}`, undefined, "get");
}
