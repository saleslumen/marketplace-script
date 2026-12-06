/**
 * @description Create an Anthropic Message for one Agent turn.
 * @param {string} model Anthropic model identifier
 * @param {array} messages Agent message history
 * @param {array} tools Agent tools
 * @param {object} configuration Anthropic Messages API inference options (`max_tokens` required; optional `temperature`, `top_p`, `top_k`, `service_tier`, `thinking`)
 * @returns {Object} Script Agent model turn adapted from Anthropic's response.
 * @property {object} message Assistant message containing one tool call.
 * @property {integer} [input_tokens] Native Anthropic input token count.
 * @property {integer} [output_tokens] Native Anthropic output token count.
 * @throws {MODEL_UNSUPPORTED} The selected model does not support tool calls.
 * @throws {MODEL_REJECTED} Anthropic rejected the request.
 * @throws {MODEL_PROTOCOL_INVALID} Agent request or response violates the model-turn contract.
 * @throws {MODEL_OUTCOME_UNCERTAIN} The provider response was lost after request dispatch.
 */
async function agentGenerate(model, messages, tools, configuration) {
  const fail = () => { throw new Error("MODEL_PROTOCOL_INVALID"); };
  if (typeof model !== "string" || !model.trim() || model !== model.trim()) fail();
  if (!Array.isArray(messages) || messages.length < 2) fail();
  if (!Array.isArray(tools) || tools.length < 2) fail();
  const inference = anthropicAgentConfiguration(configuration, fail);
  const names = new Set();
  const providerTools = tools.map((tool) => {
    if (!tool || typeof tool.name !== "string" || !/^[a-z][a-z0-9_]{0,62}$/.test(tool.name) || names.has(tool.name) ||
        typeof tool.description !== "string" || !tool.input_schema || typeof tool.input_schema !== "object" || Array.isArray(tool.input_schema)) fail();
    names.add(tool.name);
    return { name: tool.name, description: tool.description, input_schema: tool.input_schema };
  });
  const system = messages[0];
  if (!system || system.role !== "system" || typeof system.content !== "string" || Object.keys(system).some((key) => !["role", "content"].includes(key))) fail();
  const history = anthropicAgentMessages(messages.slice(1), names, fail);
  let response;
  try {
    response = await anthropicRequest("/v1/messages", {
      ...inference,
      model,
      system: system.content,
      messages: history.messages,
      tools: providerTools,
      tool_choice: { type: "any", disable_parallel_tool_use: true },
      stream: false,
    });
  } catch (error) {
    const message = String(error?.message || "");
    if (message === "ANTHROPIC_TRANSPORT_FAILED") throw new Error("MODEL_OUTCOME_UNCERTAIN");
    const rejected = /^ANTHROPIC_REQUEST_FAILED: (\d{3})\b/.exec(message);
    if (rejected) {
      const status = Number(rejected[1]);
      throw new Error(status >= 500 ? "MODEL_OUTCOME_UNCERTAIN" : (status === 400 || status === 404) && error?.providerCode === "not_found_error" ? "MODEL_UNSUPPORTED" : "MODEL_REJECTED");
    }
    if (error?.code) throw error;
    throw new Error("MODEL_OUTCOME_UNCERTAIN");
  }
  return anthropicModelTurn(response, names, history.callIds, fail);
}

function anthropicAgentMessages(messages, toolNames, fail) {
  const pending = new Map();
  const seenIds = new Set();
  const result = messages.map((message) => {
    if (!message || typeof message !== "object" || Array.isArray(message) || typeof message.role !== "string" || typeof message.content !== "string") fail();
    if (pending.size > 0 && message.role !== "tool") fail();
    if (message.role === "user") {
      if (Object.keys(message).some((key) => !["role", "content"].includes(key))) fail();
      return { role: "user", content: message.content };
    }
    if (message.role === "assistant") {
      if (Object.keys(message).some((key) => !["role", "content", "tool_calls"].includes(key)) || message.content !== "" ||
          !Array.isArray(message.tool_calls) || message.tool_calls.length !== 1) fail();
      const call = message.tool_calls[0];
      if (!call || typeof call.id !== "string" || !call.id || seenIds.has(call.id) || !toolNames.has(call.name) ||
          !call.arguments || typeof call.arguments !== "object" || Array.isArray(call.arguments)) fail();
      seenIds.add(call.id);
      pending.set(call.id, call.name);
      return { role: "assistant", content: [{ type: "tool_use", id: call.id, name: call.name, input: call.arguments }] };
    }
    if (message.role === "tool") {
      if (Object.keys(message).some((key) => !["role", "content", "tool_call_id", "tool_name"].includes(key)) ||
          typeof message.tool_call_id !== "string" || !message.tool_call_id || pending.get(message.tool_call_id) !== message.tool_name) fail();
      pending.delete(message.tool_call_id);
      return { role: "user", content: [{ type: "tool_result", tool_use_id: message.tool_call_id, content: message.content }] };
    }
    fail();
  });
  if (pending.size !== 0 || !result.length) fail();
  return { messages: result, callIds: seenIds };
}

const ANTHROPIC_AGENT_CONFIGURATION_KEYS = new Set(["max_tokens", "temperature", "top_p", "top_k", "service_tier", "thinking"]);

function anthropicAgentConfiguration(configuration, fail) {
  if (!configuration || typeof configuration !== "object" || Array.isArray(configuration) ||
      Object.keys(configuration).some((key) => !ANTHROPIC_AGENT_CONFIGURATION_KEYS.has(key)) ||
      !Number.isInteger(configuration.max_tokens) || configuration.max_tokens < 1) fail();
  const forwarded = { max_tokens: configuration.max_tokens };
  if (Object.prototype.hasOwnProperty.call(configuration, "temperature")) {
    const temperature = configuration.temperature;
    if (typeof temperature !== "number" || !Number.isFinite(temperature) || temperature < 0 || temperature > 1) fail();
    forwarded.temperature = temperature;
  }
  if (Object.prototype.hasOwnProperty.call(configuration, "top_p")) {
    const topP = configuration.top_p;
    if (typeof topP !== "number" || !Number.isFinite(topP) || topP < 0 || topP > 1) fail();
    forwarded.top_p = topP;
  }
  if (Object.prototype.hasOwnProperty.call(configuration, "top_k")) {
    const topK = configuration.top_k;
    if (!Number.isInteger(topK) || topK < 0 || topK > 500) fail();
    forwarded.top_k = topK;
  }
  if (Object.prototype.hasOwnProperty.call(configuration, "service_tier")) {
    const serviceTier = configuration.service_tier;
    if (serviceTier !== "auto" && serviceTier !== "standard_only") fail();
    forwarded.service_tier = serviceTier;
  }
  if (Object.prototype.hasOwnProperty.call(configuration, "thinking")) {
    forwarded.thinking = anthropicThinkingConfiguration(configuration.thinking, configuration.max_tokens, fail);
  }
  return forwarded;
}

function anthropicThinkingConfiguration(thinking, maxTokens, fail) {
  if (!thinking || typeof thinking !== "object" || Array.isArray(thinking) || typeof thinking.type !== "string") fail();
  if (thinking.type === "disabled") {
    if (Object.keys(thinking).some((key) => key !== "type")) fail();
    return { type: "disabled" };
  }
  if (thinking.type === "adaptive") {
    if (Object.keys(thinking).some((key) => !["type", "display"].includes(key))) fail();
    if (Object.prototype.hasOwnProperty.call(thinking, "display") && thinking.display !== "summarized" && thinking.display !== "omitted") fail();
    return Object.prototype.hasOwnProperty.call(thinking, "display") ? { type: "adaptive", display: thinking.display } : { type: "adaptive" };
  }
  if (thinking.type === "enabled") {
    if (Object.keys(thinking).some((key) => !["type", "budget_tokens", "display"].includes(key)) ||
        !Number.isInteger(thinking.budget_tokens) || thinking.budget_tokens < 1024 || thinking.budget_tokens >= maxTokens) fail();
    if (Object.prototype.hasOwnProperty.call(thinking, "display") && thinking.display !== "summarized" && thinking.display !== "omitted") fail();
    const enabled = { type: "enabled", budget_tokens: thinking.budget_tokens };
    if (Object.prototype.hasOwnProperty.call(thinking, "display")) enabled.display = thinking.display;
    return enabled;
  }
  fail();
}

function anthropicModelTurn(response, toolNames, priorCallIds, fail) {
  if (!response || response.role !== "assistant" || response.stop_reason !== "tool_use" || !Array.isArray(response.content)) fail();
  const toolUses = response.content.filter((block) => block && block.type === "tool_use");
  if (toolUses.length !== 1) fail();
  const call = toolUses[0];
  if (!call || call.type !== "tool_use" || typeof call.id !== "string" || !call.id.trim() || priorCallIds.has(call.id) || typeof call.name !== "string" || !toolNames.has(call.name) ||
      !call.input || typeof call.input !== "object" || Array.isArray(call.input) || !finiteJsonNumbers(call.input)) fail();
  const result = {
    message: {
      role: "assistant",
      content: "",
      tool_calls: [{ id: call.id, name: call.name, arguments: call.input }],
    },
  };
  const usage = response.usage;
  if (usage !== undefined) {
    if (!usage || typeof usage !== "object" || Array.isArray(usage)) fail();
    if (Object.prototype.hasOwnProperty.call(usage, "input_tokens")) {
      if (!Number.isSafeInteger(usage.input_tokens) || usage.input_tokens < 0) fail();
      result.input_tokens = usage.input_tokens;
    }
    if (Object.prototype.hasOwnProperty.call(usage, "output_tokens")) {
      if (!Number.isSafeInteger(usage.output_tokens) || usage.output_tokens < 0) fail();
      result.output_tokens = usage.output_tokens;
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
