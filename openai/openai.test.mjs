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
    ConnectionApp: { getApiKey: async (key) => { assert.equal(key, "openai"); return "test-key"; } },
    UrlFetchApp: { fetch: async (url, options) => {
      calls.push({ url, options });
      const result = await handler(url, options);
      return { getResponseCode: () => result.status || 200, getContentText: () => typeof result.body === "string" ? result.body : JSON.stringify(result.body) };
    } },
  });
  for (const file of ["http.js", "chatCompletions.js", "listModels.js", "agentGenerate.js"]) {
    runInContext(readFileSync(join(root, file), "utf8"), context, { filename: file });
  }
  return { api: runInContext("({ chatCompletions, listModels, agentGenerate })", context), calls };
};

test("chatCompletions forwards documented request body and returns provider body unchanged", async () => {
  const body = { id: "chatcmpl_1", object: "chat.completion", choices: [] };
  const script = loadScript(async () => ({ body }));
  assert.equal(JSON.stringify(await script.api.chatCompletions({ model: "gpt-4.1-mini", messages: [{ role: "user", content: "hi" }], temperature: 0 })), JSON.stringify(body));
  assert.equal(script.calls[0].url, "https://api.openai.com/v1/chat/completions");
  assert.equal(script.calls[0].options.headers.Authorization, "Bearer test-key");
  assert.deepEqual(JSON.parse(script.calls[0].options.payload), { model: "gpt-4.1-mini", messages: [{ role: "user", content: "hi" }], temperature: 0 });
});

test("chatCompletions preserves a whitespace-only native response body", async () => {
  const script = loadScript(async () => ({ body: " \n " }));
  assert.equal(await script.api.chatCompletions({ model: "gpt-4.1-mini", messages: [{ role: "user", content: "hi" }] }), " \n ");
});

test("listModels calls the documented endpoint without query parameters", async () => {
  const script = loadScript(async () => ({ body: { object: "list", data: [] } }));
  await script.api.listModels();
  assert.equal(script.calls[0].url, "https://api.openai.com/v1/models");
});

test("agentGenerate maps native OpenAI tool calls and usage to the Script turn", async () => {
  const provider = { id: "chatcmpl_1", object: "chat.completion", created: 1, model: "gpt-4.1-mini", choices: [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [{ id: "call_1", type: "function", function: { name: "lookup", arguments: "{\"q\":\"x\"}" } }] } }], usage: { prompt_tokens: 2, completion_tokens: 3, total_tokens: 5 } };
  const script = loadScript(async () => ({ body: provider }));
  const tools = [
    { name: "lookup", description: "look up", input_schema: { type: "object" } },
    { name: "finish", description: "finish", input_schema: { type: "object" } },
  ];
  const result = await script.api.agentGenerate("gpt-4.1-mini", [{ role: "system", content: "help" }, { role: "user", content: "lookup" }], tools, {});
  assert.deepEqual(JSON.parse(JSON.stringify(result)), { message: { role: "assistant", content: "", tool_calls: [{ id: "call_1", name: "lookup", arguments: { q: "x" } }] }, input_tokens: 2, output_tokens: 3 });
  assert.deepEqual(JSON.parse(script.calls[0].options.payload).tools, [
    { type: "function", function: { name: "lookup", description: "look up", parameters: { type: "object" } } },
    { type: "function", function: { name: "finish", description: "finish", parameters: { type: "object" } } },
  ]);
});

test("agentGenerate rejects invalid native token usage", async () => {
  const provider = { choices: [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [{ id: "call_1", type: "function", function: { name: "lookup", arguments: "{}" } }] } }], usage: { prompt_tokens: -1, completion_tokens: 1 } };
  const script = loadScript(async () => ({ body: provider }));
  const tools = [{ name: "lookup", description: "lookup", input_schema: { type: "object" } }, { name: "finish", description: "finish", input_schema: { type: "object" } }];
  await assert.rejects(() => script.api.agentGenerate("gpt-4.1-mini", [{ role: "system", content: "help" }, { role: "user", content: "lookup" }], tools, {}), (error) => error.message === "MODEL_PROTOCOL_INVALID");
});

test("agentGenerate classifies only an explicit missing-model response as unsupported", async (t) => {
  const tools = [{ name: "lookup", description: "lookup", input_schema: { type: "object" } }, { name: "finish", description: "finish", input_schema: { type: "object" } }];
  const messages = [{ role: "system", content: "help" }, { role: "user", content: "lookup" }];
  await t.test("generic request rejection", async () => {
    const script = loadScript(async () => ({ status: 400, body: { error: { type: "invalid_request_error", message: "invalid request" } } }));
    await assert.rejects(() => script.api.agentGenerate("gpt-4.1-mini", messages, tools, {}), (error) => error.message === "MODEL_REJECTED");
  });
  await t.test("provider identifies missing model", async () => {
    const script = loadScript(async () => ({ status: 404, body: { error: { code: "model_not_found", message: "model not found" } } }));
    await assert.rejects(() => script.api.agentGenerate("missing-model", messages, tools, {}), (error) => error.message === "MODEL_UNSUPPORTED");
  });
});

test("agentGenerate rejects reused IDs, blank IDs, and non-finite nested arguments", async (t) => {
  const tools = [{ name: "lookup", description: "lookup", input_schema: { type: "object" } }, { name: "finish", description: "finish", input_schema: { type: "object" } }];
  const history = [
    { role: "system", content: "help" }, { role: "user", content: "first" },
    { role: "assistant", content: "", tool_calls: [{ id: "call_1", name: "lookup", arguments: {} }] },
    { role: "tool", content: "done", tool_call_id: "call_1", tool_name: "lookup" }, { role: "user", content: "again" },
  ];
  const response = (id, argumentsText) => ({ choices: [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [{ id, type: "function", function: { name: "lookup", arguments: argumentsText } }] } }] });
  await t.test("reused call ID", async () => {
    const script = loadScript(async () => ({ body: response("call_1", "{}") }));
    await assert.rejects(() => script.api.agentGenerate("gpt-4.1-mini", history, tools, {}), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
  await t.test("blank call ID", async () => {
    const script = loadScript(async () => ({ body: response("   ", "{}") }));
    await assert.rejects(() => script.api.agentGenerate("gpt-4.1-mini", [{ role: "system", content: "help" }, { role: "user", content: "again" }], tools, {}), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
  await t.test("overflowing nested number", async () => {
    const script = loadScript(async () => ({ body: response("call_2", "{\"nested\":[1e400]}") }));
    await assert.rejects(() => script.api.agentGenerate("gpt-4.1-mini", [{ role: "system", content: "help" }, { role: "user", content: "again" }], tools, {}), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
});

test("native operation rejects streaming and does not make a request", async () => {
  const script = loadScript(async () => ({ body: {} }));
  await assert.rejects(() => script.api.chatCompletions({ model: "gpt-4.1-mini", messages: [], stream: true }), /stream is not supported/);
  assert.equal(script.calls.length, 0);
});

test("agentGenerate omits name from outbound tool messages", async () => {
  const provider = { choices: [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [{ id: "call_2", type: "function", function: { name: "lookup", arguments: "{}" } }] } }] };
  const script = loadScript(async () => ({ body: provider }));
  const tools = [{ name: "lookup", description: "lookup", input_schema: { type: "object" } }, { name: "finish", description: "finish", input_schema: { type: "object" } }];
  const history = [
    { role: "system", content: "help" }, { role: "user", content: "first" },
    { role: "assistant", content: "", tool_calls: [{ id: "call_1", name: "lookup", arguments: {} }] },
    { role: "tool", content: "done", tool_call_id: "call_1", tool_name: "lookup" }, { role: "user", content: "again" },
  ];
  await script.api.agentGenerate("gpt-4.1-mini", history, tools, {});
  const outbound = JSON.parse(script.calls[0].options.payload).messages;
  const toolMessage = outbound.find((message) => message.role === "tool");
  assert.deepEqual(toolMessage, { role: "tool", content: "done", tool_call_id: "call_1" });
});

test("agentGenerate accepts tool-call turns with omitted or non-empty assistant content", async (t) => {
  const tools = [{ name: "lookup", description: "lookup", input_schema: { type: "object" } }, { name: "finish", description: "finish", input_schema: { type: "object" } }];
  const messages = [{ role: "system", content: "help" }, { role: "user", content: "lookup" }];
  const expectTurn = async (providerMessage) => {
    const provider = { choices: [{ finish_reason: "tool_calls", message: providerMessage }], usage: { prompt_tokens: 1, completion_tokens: 2 } };
    const script = loadScript(async () => ({ body: provider }));
    const result = await script.api.agentGenerate("gpt-4.1-mini", messages, tools, {});
    assert.deepEqual(JSON.parse(JSON.stringify(result.message)), { role: "assistant", content: "", tool_calls: [{ id: "call_1", name: "lookup", arguments: { q: "x" } }] });
  };
  await t.test("omitted content", async () => {
    await expectTurn({ role: "assistant", tool_calls: [{ id: "call_1", type: "function", function: { name: "lookup", arguments: "{\"q\":\"x\"}" } }] });
  });
  await t.test("non-empty content", async () => {
    await expectTurn({ role: "assistant", content: "calling lookup", tool_calls: [{ id: "call_1", type: "function", function: { name: "lookup", arguments: "{\"q\":\"x\"}" } }] });
  });
});

test("agentGenerate validates and forwards Chat Completions inference configuration", async (t) => {
  const tools = [{ name: "lookup", description: "lookup", input_schema: { type: "object" } }, { name: "finish", description: "finish", input_schema: { type: "object" } }];
  const messages = [{ role: "system", content: "help" }, { role: "user", content: "lookup" }];
  const provider = { choices: [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [{ id: "call_1", type: "function", function: { name: "lookup", arguments: "{}" } }] } }] };
  await t.test("forwards allowed options after agent-controlled fields", async () => {
    const script = loadScript(async () => ({ body: provider }));
    await script.api.agentGenerate("gpt-4.1-mini", messages, tools, { temperature: 0.2, max_completion_tokens: 128, user: "tenant-1" });
    assert.deepEqual(JSON.parse(script.calls[0].options.payload), {
      temperature: 0.2,
      max_completion_tokens: 128,
      user: "tenant-1",
      model: "gpt-4.1-mini",
      messages: [{ role: "system", content: "help" }, { role: "user", content: "lookup" }],
      tools: [
        { type: "function", function: { name: "lookup", description: "lookup", parameters: { type: "object" } } },
        { type: "function", function: { name: "finish", description: "finish", parameters: { type: "object" } } },
      ],
      tool_choice: "required",
      parallel_tool_calls: false,
      stream: false,
    });
  });
  await t.test("rejects unknown configuration keys", async () => {
    const script = loadScript(async () => ({ body: provider }));
    await assert.rejects(() => script.api.agentGenerate("gpt-4.1-mini", messages, tools, { model: "other" }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
    assert.equal(script.calls.length, 0);
  });
  await t.test("rejects invalid configuration values", async () => {
    const script = loadScript(async () => ({ body: provider }));
    await assert.rejects(() => script.api.agentGenerate("gpt-4.1-mini", messages, tools, { temperature: 3 }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
    assert.equal(script.calls.length, 0);
  });
});
