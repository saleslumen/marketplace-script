import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createContext, runInContext } from "node:vm";

const root = dirname(fileURLToPath(import.meta.url));
const completion = {
  id: "chatcmpl-1",
  object: "chat.completion",
  created: 1,
  model: "gpt-4o",
  choices: [{ index: 0, message: { role: "assistant", content: "hello" }, finish_reason: "stop" }],
};
const loadScript = (handler, configuration) => {
  const calls = [];
  let tokenReads = 0;
  const context = createContext({
    ScriptContext: { configuration: configuration || { endpoint: "https://example.openai.azure.com", deployment: "chat" } },
    ConnectionApp: { getAccessToken: async () => { tokenReads += 1; return "azure-token"; } },
    UrlFetchApp: {
      fetch: async (url, options = {}) => {
        calls.push({
          url,
          method: String(options.method || "GET").toUpperCase(),
          payload: options.payload,
          authorization: options.headers && options.headers.Authorization,
          followRedirects: options.followRedirects,
        });
        const result = await handler();
        const body = result && Object.prototype.hasOwnProperty.call(result, "body") ? result.body : completion;
        return {
          getResponseCode: () => (result && result.status) || 200,
          getContentText: () => (typeof body === "string" ? body : JSON.stringify(body)),
        };
      },
    },
  });
  runInContext(readFileSync(join(root, "http.js"), "utf8"), context);
  for (const fileName of readdirSync(root).filter((name) => name.endsWith(".js") && name !== "http.js").sort()) {
    runInContext(readFileSync(join(root, fileName), "utf8"), context);
  }
  return { api: context, calls, tokenReads: () => tokenReads };
};

test("generate sends and returns the documented Azure chat completion unchanged", async () => {
  const request = { messages: [{ role: "user", content: "hello" }], tools: [{ type: "function", function: { name: "lookup", parameters: { type: "object" } } }] };
  const script = loadScript(() => ({ body: completion }));
  const result = await script.api.generate(request);
  assert.equal(JSON.stringify(result), JSON.stringify(completion));
  assert.equal(script.calls[0].method, "POST");
  assert.equal(script.calls[0].url, "https://example.openai.azure.com/openai/deployments/chat/chat/completions?api-version=2024-10-21");
  assert.equal(script.calls[0].payload, JSON.stringify(request));
  assert.equal(script.calls[0].authorization, "Bearer azure-token");
  assert.equal(script.calls[0].followRedirects, false);
  const named = loadScript(() => ({ body: completion }));
  await named.api.generate(request, " other ");
  assert.equal(named.calls[0].url, "https://example.openai.azure.com/openai/deployments/other/chat/completions?api-version=2024-10-21");
  const versioned = loadScript(() => ({ body: completion }), { endpoint: "https://example.openai.azure.com", deployment: "chat", apiVersion: "2024-06-01" });
  await versioned.api.generate(request);
  assert.equal(versioned.calls[0].url, "https://example.openai.azure.com/openai/deployments/chat/chat/completions?api-version=2024-06-01");
  const empty = loadScript(() => ({ status: 200, body: "" }));
  assert.equal(await empty.api.generate({ messages: [{ role: "user", content: "hello" }] }), undefined);
  const text = loadScript(() => ({ status: 200, body: "native-text-response" }));
  assert.equal(await text.api.generate({ messages: [{ role: "user", content: "hello" }] }), "native-text-response");
  const whitespace = loadScript(() => ({ status: 200, body: " \n " }));
  assert.equal(await whitespace.api.generate({ messages: [{ role: "user", content: "hello" }] }), " \n ");
  await assert.rejects(() => script.api.generate("hello"), /AZURE_INVALID_INPUT: request must be an object/);
});

test("generate preserves Azure HTTP failure status and message", async () => {
  const script = loadScript(() => ({ status: 429, body: { error: { code: "TooManyRequests", message: "retry later" } } }));
  await assert.rejects(() => script.api.generate({ messages: [{ role: "user", content: "hello" }] }), /AZURE_REQUEST_FAILED \(429\):/);
});

test("agentGenerate sends the deployment and maps Azure tool call and usage", async () => {
  const provider = { choices: [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [{ id: "call_1", type: "function", function: { name: "finish", arguments: "{\"ok\":true}" } }] } }], usage: { prompt_tokens: 5, completion_tokens: 3 } };
  const script = loadScript(() => ({ body: provider }));
  const tools = [
    { name: "finish", description: "Finish", input_schema: { type: "object" } },
    { name: "request_input", description: "Ask", input_schema: { type: "object" } },
  ];
  const result = await script.api.agentGenerate("agent-deployment", [{ role: "system", content: "help" }, { role: "user", content: "go" }], tools, {});
  assert.deepEqual(JSON.parse(JSON.stringify(result)), { message: { role: "assistant", content: "", tool_calls: [{ id: "call_1", name: "finish", arguments: { ok: true } }] }, input_tokens: 5, output_tokens: 3 });
  assert.equal(script.calls[0].url, "https://example.openai.azure.com/openai/deployments/agent-deployment/chat/completions?api-version=2024-10-21");
  assert.deepEqual(JSON.parse(script.calls[0].payload), {
    messages: [{ role: "system", content: "help" }, { role: "user", content: "go" }],
    tools: tools.map((tool) => ({ type: "function", function: { name: tool.name, description: tool.description, parameters: tool.input_schema } })),
    tool_choice: "required", parallel_tool_calls: false, stream: false,
  });
});

test("Azure origin is validated before credentials and redirects are disabled", async () => {
  const invalid = loadScript(() => ({ body: completion }), { endpoint: "https://attacker.example", deployment: "chat" });
  await assert.rejects(() => invalid.api.generate({ messages: [{ role: "user", content: "hi" }] }), /AZURE_NOT_CONFIGURED: endpoint must be an Azure OpenAI origin/);
  assert.equal(invalid.tokenReads(), 0);
  assert.equal(invalid.calls.length, 0);
  const response = loadScript(() => ({ status: 302, body: "redirect" }));
  await assert.rejects(() => response.api.generate({ messages: [{ role: "user", content: "hi" }] }), /AZURE_REQUEST_FAILED \(302\):/);
  assert.equal(response.calls.length, 1);
  assert.equal(response.calls[0].followRedirects, false);
});

test("agentGenerate rejects invalid native token usage", async () => {
  const provider = { choices: [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [{ id: "call_1", type: "function", function: { name: "finish", arguments: "{}" } }] } }], usage: { prompt_tokens: 0, completion_tokens: -1 } };
  const script = loadScript(() => ({ body: provider }));
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  await assert.rejects(() => script.api.agentGenerate("chat", [{ role: "system", content: "help" }, { role: "user", content: "go" }], tools, {}), (error) => error.message === "MODEL_PROTOCOL_INVALID");
});

test("agentGenerate classifies only an explicit missing-deployment response as unsupported", async (t) => {
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  const messages = [{ role: "system", content: "help" }, { role: "user", content: "go" }];
  await t.test("generic request rejection", async () => {
    const script = loadScript(() => ({ status: 400, body: { error: { code: "InvalidApiVersionParameter", message: "invalid API version" } } }));
    await assert.rejects(() => script.api.agentGenerate("chat", messages, tools, {}), (error) => error.message === "MODEL_REJECTED");
  });
  await t.test("provider identifies missing deployment", async () => {
    const script = loadScript(() => ({ status: 404, body: { error: { code: "DeploymentNotFound", message: "deployment not found" } } }));
    await assert.rejects(() => script.api.agentGenerate("missing-deployment", messages, tools, {}), (error) => error.message === "MODEL_UNSUPPORTED");
  });
});

test("agentGenerate maps tool messages without Azure name and accepts varied assistant content", async (t) => {
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  const history = [
    { role: "system", content: "help" }, { role: "user", content: "first" },
    { role: "assistant", content: "", tool_calls: [{ id: "call_1", name: "finish", arguments: {} }] },
    { role: "tool", content: "done", tool_call_id: "call_1", tool_name: "finish" }, { role: "user", content: "again" },
  ];
  const response = (content) => ({ choices: [{ finish_reason: "tool_calls", message: { role: "assistant", tool_calls: [{ id: "call_2", type: "function", function: { name: "finish", arguments: "{}" } }], ...(content === undefined ? {} : { content }) } }] });
  await t.test("tool payload omits name", async () => {
    const script = loadScript(() => ({ body: response(null) }));
    await script.api.agentGenerate("chat", history, tools, {});
    const payload = JSON.parse(script.calls[0].payload);
    assert.deepEqual(payload.messages[3], { role: "tool", content: "done", tool_call_id: "call_1" });
    assert.equal(payload.messages[3].name, undefined);
  });
  await t.test("omitted assistant content", async () => {
    const script = loadScript(() => ({ body: response(undefined) }));
    const result = await script.api.agentGenerate("chat", [{ role: "system", content: "help" }, { role: "user", content: "go" }], tools, {});
    assert.equal(result.message.tool_calls[0].id, "call_2");
  });
  await t.test("non-empty assistant content", async () => {
    const script = loadScript(() => ({ body: response("thinking") }));
    const result = await script.api.agentGenerate("chat", [{ role: "system", content: "help" }, { role: "user", content: "go" }], tools, {});
    assert.equal(result.message.content, "");
    assert.equal(result.message.tool_calls[0].name, "finish");
  });
});

test("agentGenerate validates and forwards inference configuration", async (t) => {
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  const messages = [{ role: "system", content: "help" }, { role: "user", content: "go" }];
  const provider = { choices: [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [{ id: "call_1", type: "function", function: { name: "finish", arguments: "{}" } }] } }] };
  const configuration = { max_completion_tokens: 256, temperature: 0.2, top_p: 0.9, reasoning_effort: "low", seed: 7, presence_penalty: 0.1, frequency_penalty: -0.5, user: "agent-turn" };
  await t.test("forwards allowed keys after agent controls", async () => {
    const script = loadScript(() => ({ body: provider }));
    await script.api.agentGenerate("chat", messages, tools, configuration);
    assert.deepEqual(JSON.parse(script.calls[0].payload), {
      ...configuration,
      messages: [{ role: "system", content: "help" }, { role: "user", content: "go" }],
      tools: tools.map((tool) => ({ type: "function", function: { name: tool.name, description: tool.description, parameters: tool.input_schema } })),
      tool_choice: "required", parallel_tool_calls: false, stream: false,
    });
  });
  await t.test("rejects reserved body keys", async () => {
    const script = loadScript(() => ({ body: provider }));
    for (const key of ["messages", "tools", "tool_choice", "parallel_tool_calls", "stream"]) {
      await assert.rejects(() => script.api.agentGenerate("chat", messages, tools, { [key]: key === "messages" ? [] : key === "tools" ? [] : false }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
    }
  });
  await t.test("rejects unknown keys", async () => {
    const script = loadScript(() => ({ body: provider }));
    await assert.rejects(() => script.api.agentGenerate("chat", messages, tools, { model: "gpt-4o" }), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
});

test("agentGenerate rejects reused IDs, blank IDs, and non-finite nested arguments", async (t) => {
  const tools = [{ name: "finish", description: "Finish", input_schema: { type: "object" } }, { name: "request_input", description: "Ask", input_schema: { type: "object" } }];
  const history = [
    { role: "system", content: "help" }, { role: "user", content: "first" },
    { role: "assistant", content: "", tool_calls: [{ id: "call_1", name: "finish", arguments: {} }] },
    { role: "tool", content: "done", tool_call_id: "call_1", tool_name: "finish" }, { role: "user", content: "again" },
  ];
  const response = (id, argumentsText) => ({ choices: [{ finish_reason: "tool_calls", message: { role: "assistant", content: null, tool_calls: [{ id, type: "function", function: { name: "finish", arguments: argumentsText } }] } }] });
  await t.test("reused call ID", async () => {
    const script = loadScript(() => ({ body: response("call_1", "{}") }));
    await assert.rejects(() => script.api.agentGenerate("chat", history, tools, {}), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
  await t.test("blank call ID", async () => {
    const script = loadScript(() => ({ body: response("   ", "{}") }));
    await assert.rejects(() => script.api.agentGenerate("chat", [{ role: "system", content: "help" }, { role: "user", content: "again" }], tools, {}), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
  await t.test("overflowing nested number", async () => {
    const script = loadScript(() => ({ body: response("call_2", "{\"nested\":[1e400]}") }));
    await assert.rejects(() => script.api.agentGenerate("chat", [{ role: "system", content: "help" }, { role: "user", content: "again" }], tools, {}), (error) => error.message === "MODEL_PROTOCOL_INVALID");
  });
});
