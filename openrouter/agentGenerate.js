/**
 * @description Create a non-streaming OpenRouter chat completion for one Agent turn.
 * @param {string} model OpenRouter model identifier
 * @param {array} messages Agent message history
 * @param {array} tools Agent tools
 * @param {object} configuration OpenRouter Chat Completions inference options
 * @returns {Object} Script Agent model turn adapted from the OpenRouter response.
 * @property {object} message Assistant message containing one tool call.
 * @property {integer} [input_tokens] Native OpenRouter prompt token count.
 * @property {integer} [output_tokens] Native OpenRouter completion token count.
 * @throws {MODEL_UNSUPPORTED} The selected model does not support tool calls.
 * @throws {MODEL_REJECTED} OpenRouter rejected the request.
 * @throws {MODEL_PROTOCOL_INVALID} Agent request or response violates the model-turn contract.
 * @throws {MODEL_OUTCOME_UNCERTAIN} The provider response was lost after request dispatch.
 */
async function agentGenerate(model, messages, tools, configuration) {
  const fail = () => { throw new Error("MODEL_PROTOCOL_INVALID"); };
  if (typeof model !== "string" || !model.trim() || model !== model.trim()) fail();
  if (!Array.isArray(messages) || messages.length < 2) fail();
  if (!Array.isArray(tools) || tools.length < 2) fail();
  const inference = agentInferenceConfiguration(configuration, fail);
  const names = new Set();
  const providerTools = tools.map((tool) => {
    if (!tool || typeof tool.name !== "string" || !/^[a-z][a-z0-9_]{0,62}$/.test(tool.name) || names.has(tool.name) ||
        typeof tool.description !== "string" || !tool.input_schema || typeof tool.input_schema !== "object" || Array.isArray(tool.input_schema)) fail();
    names.add(tool.name);
    return { type: "function", function: { name: tool.name, description: tool.description, parameters: tool.input_schema } };
  });
  const history = normalizedAgentMessages(messages, names, fail);
  const provider = inference.provider === undefined
    ? { allow_fallbacks: false, require_parameters: true }
    : { allow_fallbacks: false, require_parameters: true, ...inference.provider };
  const { provider: _provider, ...inferenceBody } = inference;
  let response;
  try {
    response = await openrouterOperation({
      model,
      messages: history.messages,
      tools: providerTools,
      tool_choice: "required",
      parallel_tool_calls: false,
      provider,
      stream: false,
      ...inferenceBody,
    }, { method: "POST", path: "/chat/completions", rejectStream: true, encoding: "json" });
  } catch (error) {
    const message = String(error?.message || "");
    if (error?.scriptErrorType === "NETWORK_ERROR" || error?.name === "UrlFetchNetworkError") throw new Error("MODEL_OUTCOME_UNCERTAIN");
    const rejected = /^OPENROUTER_REQUEST_FAILED: (\d{3})\b/.exec(message);
    if (rejected) {
      const status = Number(rejected[1]);
      throw new Error(status >= 500 ? "MODEL_OUTCOME_UNCERTAIN" : (status === 400 || status === 404) && error?.providerCode === "model_not_found" ? "MODEL_UNSUPPORTED" : "MODEL_REJECTED");
    }
    if (error?.code) throw error;
    throw new Error("MODEL_OUTCOME_UNCERTAIN");
  }
  return openRouterModelTurn(response, names, history.callIds, fail);
}
const AGENT_RESERVED_CONFIGURATION_KEYS = new Set(["model", "messages", "tools", "tool_choice", "parallel_tool_calls", "stream"]);
const AGENT_INFERENCE_INTEGER_KEYS = new Set(["max_tokens", "max_completion_tokens", "top_k", "seed"]);
const AGENT_INFERENCE_NUMBER_KEYS = new Set(["temperature", "top_p", "min_p", "top_a", "presence_penalty", "frequency_penalty", "repetition_penalty"]);
const AGENT_INFERENCE_STRING_KEYS = new Set(["reasoning_effort", "user"]);
function agentInferenceConfiguration(configuration, fail) {
  if (!configuration || typeof configuration !== "object" || Array.isArray(configuration)) fail();
  const forward = {};
  for (const key of Object.keys(configuration)) {
    if (AGENT_RESERVED_CONFIGURATION_KEYS.has(key)) fail();
    const value = configuration[key];
    if (AGENT_INFERENCE_INTEGER_KEYS.has(key)) {
      if (!Number.isInteger(value)) fail();
      forward[key] = value;
      continue;
    }
    if (AGENT_INFERENCE_NUMBER_KEYS.has(key)) {
      if (typeof value !== "number" || !Number.isFinite(value)) fail();
      forward[key] = value;
      continue;
    }
    if (AGENT_INFERENCE_STRING_KEYS.has(key)) {
      if (typeof value !== "string") fail();
      forward[key] = value;
      continue;
    }
    if (key === "reasoning") {
      if (!value || typeof value !== "object" || Array.isArray(value)) fail();
      forward.reasoning = value;
      continue;
    }
    if (key === "provider") {
      if (!value || typeof value !== "object" || Array.isArray(value)) fail();
      forward.provider = value;
      continue;
    }
    fail();
  }
  return forward;
}
function normalizedAgentMessages(messages, toolNames, fail) {
  const pending = new Map();
  const seenIds = new Set();
  const normalized = messages.map((message, index) => {
    if (!message || typeof message !== "object" || Array.isArray(message) || typeof message.role !== "string" || typeof message.content !== "string") fail();
    if ((index === 0) !== (message.role === "system") || (pending.size > 0 && message.role !== "tool")) fail();
    if (message.role === "system" || message.role === "user") {
      if (Object.keys(message).some((key) => !["role", "content"].includes(key))) fail();
      return { role: message.role, content: message.content };
    }
    if (message.role === "assistant") {
      if (Object.keys(message).some((key) => !["role", "content", "tool_calls"].includes(key)) || message.content !== "" ||
          !Array.isArray(message.tool_calls) || message.tool_calls.length !== 1) fail();
      const calls = message.tool_calls.map((call) => {
        if (!call || typeof call.id !== "string" || !call.id || seenIds.has(call.id) || !toolNames.has(call.name) ||
            !call.arguments || typeof call.arguments !== "object" || Array.isArray(call.arguments)) fail();
        seenIds.add(call.id);
        pending.set(call.id, call.name);
        return { id: call.id, type: "function", function: { name: call.name, arguments: JSON.stringify(call.arguments) } };
      });
      return { role: "assistant", content: "", tool_calls: calls };
    }
    if (message.role === "tool") {
      if (Object.keys(message).some((key) => !["role", "content", "tool_call_id", "tool_name"].includes(key)) ||
          typeof message.tool_call_id !== "string" || !message.tool_call_id || pending.get(message.tool_call_id) !== message.tool_name) fail();
      pending.delete(message.tool_call_id);
      return { role: "tool", content: message.content, tool_call_id: message.tool_call_id };
    }
    fail();
  });
  if (pending.size !== 0) fail();
  return { messages: normalized, callIds: seenIds };
}
function openRouterModelTurn(response, toolNames, priorCallIds, fail) {
  const choice = response && Array.isArray(response.choices) && response.choices.length === 1 ? response.choices[0] : null;
  const message = choice && choice.message;
  const calls = message && message.tool_calls;
  if (Object.prototype.hasOwnProperty.call(response, "model") && (typeof response.model !== "string" || !response.model.trim())) fail();
  if (!response || !choice || choice.finish_reason !== "tool_calls" || !message || message.role !== "assistant" ||
      !Array.isArray(calls) || calls.length !== 1) fail();
  const call = calls[0];
  if (!call || typeof call.id !== "string" || !call.id.trim() || priorCallIds.has(call.id) || call.type !== "function" || !call.function ||
      typeof call.function.name !== "string" || !toolNames.has(call.function.name) || typeof call.function.arguments !== "string") fail();
  let argumentsValue;
  try { argumentsValue = JSON.parse(call.function.arguments); } catch (_error) { fail(); }
  if (!argumentsValue || typeof argumentsValue !== "object" || Array.isArray(argumentsValue) || !finiteJsonNumbers(argumentsValue)) fail();
  const result = {
    message: {
      role: "assistant",
      content: "",
      tool_calls: [{ id: call.id, name: call.function.name, arguments: argumentsValue }],
    },
  };
  const usage = response.usage;
  if (usage !== undefined) {
    if (!usage || typeof usage !== "object" || Array.isArray(usage)) fail();
    if (Object.prototype.hasOwnProperty.call(usage, "prompt_tokens")) {
      if (!Number.isSafeInteger(usage.prompt_tokens) || usage.prompt_tokens < 0) fail();
      result.input_tokens = usage.prompt_tokens;
    }
    if (Object.prototype.hasOwnProperty.call(usage, "completion_tokens")) {
      if (!Number.isSafeInteger(usage.completion_tokens) || usage.completion_tokens < 0) fail();
      result.output_tokens = usage.completion_tokens;
    }
  }
  return result;
}
function finiteJsonNumbers(value) {
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(finiteJsonNumbers);
  if (value && typeof value === "object") return Object.values(value).every(finiteJsonNumbers);
  return true;
}