/**
 * @description Create a non-streaming OpenAI chat completion for one Agent turn.
 * @param {string} model OpenAI model identifier
 * @param {array} messages Agent message history
 * @param {array} tools Agent tools
 * @param {object} configuration Optional OpenAI Chat Completions inference options
 * @returns {Object} Script Agent model turn adapted from the OpenAI response.
 * @property {object} message Assistant message containing one tool call.
 * @property {integer} [input_tokens] Native OpenAI prompt token count.
 * @property {integer} [output_tokens] Native OpenAI completion token count.
 * @throws {MODEL_UNSUPPORTED} The selected model does not support tool calls.
 * @throws {MODEL_REJECTED} OpenAI rejected the request.
 * @throws {MODEL_PROTOCOL_INVALID} Agent request inputs are invalid.
 * @throws {MODEL_OUTCOME_UNCERTAIN} The provider response was lost after request dispatch.
 */
async function agentGenerate(model, messages, tools, configuration) {
  const fail = () => { throw new Error("MODEL_PROTOCOL_INVALID"); };
  if (typeof model !== "string" || !model.trim() || model !== model.trim()) fail("model is invalid");
  if (!Array.isArray(messages) || messages.length < 2) fail("messages are invalid");
  if (!Array.isArray(tools) || tools.length < 2) fail("tools are invalid");
  const inference = openAIAgentConfiguration(configuration, fail);
  const names = new Set();
  const providerTools = tools.map((tool) => {
    if (!tool || typeof tool.name !== "string" || !/^[a-z][a-z0-9_]{0,62}$/.test(tool.name) || names.has(tool.name) ||
        typeof tool.description !== "string" || !tool.input_schema || typeof tool.input_schema !== "object" || Array.isArray(tool.input_schema)) fail();
    names.add(tool.name);
    return { type: "function", function: { name: tool.name, description: tool.description, parameters: tool.input_schema } };
  });
  const history = normalizedAgentMessages(messages, names, fail);
  let response;
  try {
    response = await openaiRequest("/chat/completions", "post", {
      ...inference,
      model,
      messages: history.messages,
      tools: providerTools,
      tool_choice: "required",
      parallel_tool_calls: false,
      stream: false,
    });
  } catch (error) {
    const message = String(error?.message || "");
    if (error?.scriptErrorType === "NETWORK_ERROR" || error?.name === "UrlFetchNetworkError") {
      throw new Error("MODEL_OUTCOME_UNCERTAIN");
    }
    const rejected = /^OPENAI_REQUEST_FAILED: (\d{3})\b/.exec(message);
    if (rejected) {
      const status = Number(rejected[1]);
      throw new Error(status >= 500 ? "MODEL_OUTCOME_UNCERTAIN" : (status === 400 || status === 404) && error?.providerCode === "model_not_found" ? "MODEL_UNSUPPORTED" : "MODEL_REJECTED");
    }
    if (error?.code) throw error;
    throw new Error("MODEL_OUTCOME_UNCERTAIN");
  }
  return openAIModelTurn(response, names, history.callIds, fail);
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

function openAIModelTurn(response, toolNames, priorCallIds, fail) {
  const choice = response && Array.isArray(response.choices) && response.choices.length === 1 ? response.choices[0] : null;
  const message = choice && choice.message;
  const calls = message && message.tool_calls;
  if (!choice || choice.finish_reason !== "tool_calls" || !message || message.role !== "assistant" ||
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

const AGENT_CONFIGURATION_KEYS = new Set([
  "max_completion_tokens", "temperature", "top_p", "reasoning_effort", "seed",
  "service_tier", "presence_penalty", "frequency_penalty", "user",
]);

function openAIAgentConfiguration(configuration, fail) {
  if (!configuration || typeof configuration !== "object" || Array.isArray(configuration)) fail();
  const keys = Object.keys(configuration);
  if (keys.some((key) => !AGENT_CONFIGURATION_KEYS.has(key))) fail();
  const result = {};
  for (const key of keys) {
    const value = configuration[key];
    if (key === "max_completion_tokens") {
      if (!Number.isInteger(value) || value < 1) fail();
      result.max_completion_tokens = value;
    } else if (key === "temperature") {
      if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 2) fail();
      result.temperature = value;
    } else if (key === "top_p") {
      if (typeof value !== "number" || !Number.isFinite(value) || value <= 0 || value > 1) fail();
      result.top_p = value;
    } else if (key === "reasoning_effort") {
      if (value !== "low" && value !== "medium" && value !== "high") fail();
      result.reasoning_effort = value;
    } else if (key === "seed") {
      if (!Number.isInteger(value)) fail();
      result.seed = value;
    } else if (key === "service_tier") {
      if (value !== "auto" && value !== "default" && value !== "flex" && value !== "priority") fail();
      result.service_tier = value;
    } else if (key === "presence_penalty" || key === "frequency_penalty") {
      if (typeof value !== "number" || !Number.isFinite(value) || value < -2 || value > 2) fail();
      result[key] = value;
    } else if (key === "user") {
      if (typeof value !== "string" || !value) fail();
      result.user = value;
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
