# Anthropic

Anthropic Messages API app using a user-owned API key. Native operations return the parsed successful provider response body unchanged; non-JSON successful bodies are returned as text.

## Connection

The required user API key connection is `anthropic`. Requests use the `x-api-key` header and `anthropic-version: 2026-10-21` against `https://api.anthropic.com`.

## Operations

| Operation | API operation |
| --- | --- |
| `createMessage` | Create a Message: POST `/v1/messages`. `stream: true` is rejected because Apps Script cannot consume server-sent events. |
| `listModels` | List available models: GET `/v1/models`, with documented pagination, lifecycle, and limit parameters. |
| `agentGenerate` | Create one non-streaming Message for an Agent turn. Maps exactly one native `tool_use` block (ignoring preceding `text` / `thinking` blocks) and usage into Script's Agent model-turn contract. `configuration.max_tokens` is required; optional upstream inference fields such as `temperature`, `top_p`, `top_k`, `service_tier`, and `thinking` are validated and forwarded. |

The JSDoc on each function is the parameter and error contract. `agentGenerate` puts the first Agent system message in Anthropic's top-level `system` field, maps Agent function schemas to Anthropic tools, converts prior native tool calls and results, and returns only the native tool-use ID, name, input, and token counts required by Script. Native `createMessage` responses remain unchanged.

## API references

- [Create a Message](https://platform.claude.com/docs/en/api/messages/create)
- [List Models](https://platform.claude.com/docs/en/api/models/list)
- [API versions](https://platform.claude.com/docs/en/api/versioning)
- [Authentication](https://platform.claude.com/docs/en/manage-claude/authentication)
