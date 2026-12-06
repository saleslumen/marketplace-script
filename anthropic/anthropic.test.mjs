import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const root = dirname(fileURLToPath(import.meta.url));
const loadScript = (handler) => {
  const calls = [];
  const context = createContext({
    ConnectionApp: { getApiKey: async (key) => { assert.equal(key, "anthropic"); return "test-key"; } },
    UrlFetchApp: { fetch: async (url, options) => {
      calls.push({ url, options });
      const result = await handler(url, options);
      return { getResponseCode: () => result.status || 200, getContentText: () => typeof result.body === "string" ? result.body : JSON.stringify(result.body) };
    } },
  });
  for (const file of ["http.js", "createMessage.js", "listModels.js", "agentGenerate.js"]) runInContext(readFileSync(join(root, file), "utf8"), context, { filename: file });
  return { api: runInContext("({ createMessage, listModels, agentGenerate })", context), calls };
};

test("createMessage forwards the native body and returns the native response unchanged", async () => {
  const body = { id: "msg_1", type: "message", content: [{ type: "text", text: "hello" }], usage: { input_tokens: 2, output_tokens: 1 } };
  const script = loadScript(async () => ({ body }));
  assert.equal(JSON.stringify(await script.api.createMessage({ model: "claude-sonnet-4-5", max_tokens: 80, messages: [{ role: "user", content: "hi" }] })), JSON.stringify(body));
  assert.equal(script.calls[0].url, "https://api.anthropic.com/v1/messages");
  assert.equal(script.calls[0].options.headers["x-api-key"], "test-key");
  assert.equal(script.calls[0].options.headers["anthropic-version"], "2026-10-21");
  assert.deepEqual(JSON.parse(script.calls[0].options.payload), { model: "claude-sonnet-4-5", max_tokens: 80, messages: [{ role: "user", content: "hi" }] });
});

test("createMessage preserves a whitespace-only native response body", async () => {
  const script = loadScript(async () => ({ body: " \n " }));
  assert.equal(await script.api.createMessage({ model: "claude-sonnet-4-5", max_tokens: 80, messages: [{ role: "user", content: "hi" }] }), " \n ");
});

test("listModels encodes documented pagination and lifecycle query parameters", async () => {
  const body = { data: [{ id: "claude-sonnet", type: "model" }], has_more: false };
  const script = loadScript(async () => ({ body }));
  assert.equal(JSON.stringify(await script.api.listModels({ after_id: "model 1", lifecycle: ["active", "deprecated"], limit: 25 })), JSON.stringify(body));
  assert.equal(script.calls[0].url, "https://api.anthropic.com/v1/models?after_id=model%201&lifecycle=active&lifecycle=deprecated&limit=25");
  assert.equal(script.calls[0].options.method, "get");
  assert.equal(script.calls[0].options.payload, undefined);
  await assert.rejects(() => script.api.listModels({ lifecycle: ["unknown"] }), /documented lifecycle values/);
  assert.equal(script.calls.length, 1);
});

test("agentGenerate adapts native tool use and maps prior tool results", async () => {
  const response = { role: "assistant", stop_reason: "tool_use", content: [{ type: "tool_use", id: "toolu_1", name: "finish", input: { answer: "done" } }], usage: { input_tokens: 4, output_tokens: 2 } };
  const script = loadScript(async () => ({ body: response }));
  const tools = [
    { name: "finish", description: "Finish", input_schema: { type: "object" } },
    { name: "request_input", description: "Ask", input_schema: { type: "object" } },
  ];
  const messages = [
    { role: "system", content: "help" },
    { role: "user", content: "lookup" },
    { role: "assistant", content: "", tool_calls: [{ id: "toolu_prev", name: "finish", arguments: { answer: "old" } }] },
    { role: "tool", content: "done", tool_call_id: "toolu_prev", tool_name: "finish" },
  ];
  const result = await script.api.agentGenerate("claude-sonnet-4-5", messages, tools, { max_tokens: 256 });
  assert.deepEqual(JSON.parse(JSON.stringify(result)), { message: { role: "assistant", content: "", tool_calls: [{ id: "toolu_1", name: "finish", arguments: { answer: "done" } }] }, input_tokens: 4, output_tokens: 2 });
  assert.deepEqual(JSON.parse(script.calls[0].options.payload), {
    model: "claude-sonnet-4-5", system: "help", max_tokens: 256, tool_choice: { type: "any", disable_parallel_tool_use: true }, stream: false,
    tools: tools.map((tool) => ({ name: tool.name, description: tool.description, input_schema: tool.input_schema })),
    messages: [
      { role: "user", content: "lookup" },
      { role: "assistant", content: [{ type: "tool_use", id: "toolu_prev", name: "finish", input: { answer: "old" } }] },
      { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_prev", content: "done" }] },
    ],
  });
});

test("agentGenerate ignores non-tool_use content blocks when extracting one tool call", async () => {
  const response = {
    role: "assistant",
    stop_reason: "tool_use",
    content: [
      { type: "thinking", thinking: "plan" },
      { type: "redacted_thinking", data: "opaque" },
      { type: "text", text: "calling a tool" },
      { type: "tool_use", id: "toolu_1", name: "finish", input: { answer: "done" } },
    ],
    usage: { input_tokens: 8, output_tokens: 3 },
  };
  const script = loadScript(async () => ({ body: response }));
  const tools = [
    { name: "finish", description: "Finish", input_schema: { type: "object" } },
    { name: "request_input", description: "Ask", input_schema: { type: "object" } },
  ];
  const result = await script.api.agentGenerate("claude-sonnet-4-5", [{ role: "system", content: "help" }, { role: "user", content: "hi" }], tools, { max_tokens: 256 });
  assert.deepEqual(JSON.parse(JSON.stringify(result)), {
    message: { role: "assistant", content: "", tool_calls: [{ id: "toolu_1", name: "finish", arguments: { answer: "done" } }] },
    input_tokens: 8,
    output_tokens: 3,
  });
});

test("agentGenerate rejects zero or multiple native tool_use blocks", async (t) => {
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  const messages = [{ role: "system", content: "help" }, { role: "user", content: "hi" }];
  await t.test("no tool_use block", async () => {
    const script = loadScript(async () => ({ body: { role: "assistant", stop_reason: "tool_use", content: [{ type: "text", text: "oops" }] } }));
    await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", messages, tools, { max_tokens: 128 }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
  await t.test("parallel tool_use blocks", async () => {
    const script = loadScript(async () => ({
      body: {
        role: "assistant", stop_reason: "tool_use",
        content: [
          { type: "tool_use", id: "toolu_1", name: "finish", input: {} },
          { type: "tool_use", id: "toolu_2", name: "finish", input: {} },
        ],
      },
    }));
    await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", messages, tools, { max_tokens: 128 }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
});

test("agentGenerate validates and forwards optional Messages API inference configuration", async (t) => {
  const response = { role: "assistant", stop_reason: "tool_use", content: [{ type: "tool_use", id: "toolu_1", name: "finish", input: {} }] };
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  const messages = [{ role: "system", content: "help" }, { role: "user", content: "hi" }];
  await t.test("forwards documented optional fields", async () => {
    const script = loadScript(async () => ({ body: response }));
    await script.api.agentGenerate("claude-sonnet-4-5", messages, tools, {
      max_tokens: 2048,
      temperature: 0.4,
      top_p: 0.9,
      top_k: 40,
      service_tier: "auto",
      thinking: { type: "enabled", budget_tokens: 1024 },
    });
    assert.deepEqual(JSON.parse(script.calls[0].options.payload), {
      max_tokens: 2048,
      temperature: 0.4,
      top_p: 0.9,
      top_k: 40,
      service_tier: "auto",
      thinking: { type: "enabled", budget_tokens: 1024 },
      model: "claude-sonnet-4-5",
      system: "help",
      tool_choice: { type: "any", disable_parallel_tool_use: true },
      stream: false,
      tools: tools.map((tool) => ({ name: tool.name, description: tool.description, input_schema: tool.input_schema })),
      messages: [{ role: "user", content: "hi" }],
    });
  });
  await t.test("rejects unknown configuration and reserved body fields", async () => {
    const script = loadScript(async () => ({ body: response }));
    await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", messages, tools, { max_tokens: 128, stream: true }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
    assert.equal(script.calls.length, 0);
    await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", messages, tools, { max_tokens: 128, model: "other" }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
    assert.equal(script.calls.length, 0);
  });
  await t.test("rejects thinking budget incompatible with max_tokens", async () => {
    const script = loadScript(async () => ({ body: response }));
    await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", messages, tools, { max_tokens: 1024, thinking: { type: "enabled", budget_tokens: 1024 } }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
    assert.equal(script.calls.length, 0);
  });
});

test("agentGenerate rejects malformed provider turns and invalid configuration", async () => {
  const script = loadScript(async () => ({ body: { stop_reason: "end_turn", content: [] } }));
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", [{ role: "system", content: "help" }, { role: "user", content: "hi" }], tools, {}), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  assert.equal(script.calls.length, 0);
  await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", [{ role: "system", content: "help" }, { role: "user", content: "hi" }], tools, { max_tokens: 128 }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  assert.equal(script.calls.length, 1);
});

test("agentGenerate rejects invalid native token usage", async () => {
  const script = loadScript(async () => ({ body: { role: "assistant", stop_reason: "tool_use", content: [{ type: "tool_use", id: "toolu_1", name: "finish", input: {} }], usage: { input_tokens: 1, output_tokens: -1 } } }));
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", [{ role: "system", content: "help" }, { role: "user", content: "hi" }], tools, { max_tokens: 128 }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
});

test("agentGenerate classifies only an explicit missing-model response as unsupported", async (t) => {
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  const messages = [{ role: "system", content: "help" }, { role: "user", content: "hi" }];
  await t.test("generic request rejection", async () => {
    const script = loadScript(async () => ({ status: 400, body: { type: "error", error: { type: "invalid_request_error", message: "invalid max_tokens" } } }));
    await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", messages, tools, { max_tokens: 128 }), (error) => error.message === "MODEL_REJECTED");
  });
  await t.test("provider identifies missing model", async () => {
    const script = loadScript(async () => ({ status: 404, body: { type: "error", error: { type: "not_found_error", message: "model not found" } } }));
    await assert.rejects(() => script.api.agentGenerate("missing-model", messages, tools, { max_tokens: 128 }), (error) => error.message === "MODEL_UNSUPPORTED");
  });
});

test("agentGenerate rejects invalid role, reused IDs, blank IDs, and non-finite nested arguments", async (t) => {
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  const history = [
    { role: "system", content: "help" }, { role: "user", content: "first" },
    { role: "assistant", content: "", tool_calls: [{ id: "toolu_1", name: "finish", arguments: {} }] },
    { role: "tool", content: "done", tool_call_id: "toolu_1", tool_name: "finish" }, { role: "user", content: "again" },
  ];
  const response = (id, input, role = "assistant") => ({ role, stop_reason: "tool_use", content: [{ type: "tool_use", id, name: "finish", input }] });
  await t.test("wrong native role", async () => {
    const script = loadScript(() => ({ body: response("toolu_2", {}, "user") }));
    await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", [{ role: "system", content: "help" }, { role: "user", content: "again" }], tools, { max_tokens: 128 }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
  await t.test("reused call ID", async () => {
    const script = loadScript(() => ({ body: response("toolu_1", {}) }));
    await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", history, tools, { max_tokens: 128 }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
  await t.test("blank call ID", async () => {
    const script = loadScript(() => ({ body: response("   ", {}) }));
    await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", [{ role: "system", content: "help" }, { role: "user", content: "again" }], tools, { max_tokens: 128 }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
  await t.test("non-finite nested number", async () => {
    const providerJson = '{"role":"assistant","stop_reason":"tool_use","content":[{"type":"tool_use","id":"toolu_2","name":"finish","input":{"nested":[1e400]}}]}';
    const script = loadScript(() => ({ body: providerJson }));
    await assert.rejects(() => script.api.agentGenerate("claude-sonnet-4-5", [{ role: "system", content: "help" }, { role: "user", content: "again" }], tools, { max_tokens: 128 }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
});
