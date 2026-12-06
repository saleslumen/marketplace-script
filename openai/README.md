# OpenAI

OpenAI API provider using a user-owned API key. Native operations return the parsed successful response body unchanged; non-JSON successful bodies are returned as text.

## Connection

The required user API key connection is `openai`. Requests use `Authorization: Bearer <key>` against `https://api.openai.com/v1`.

## Operations

| Operation | API operation |
| --- | --- |
| `chatCompletions` | Create a chat completion: POST `/v1/chat/completions`. The request body is forwarded as supplied; `stream: true` is rejected because Apps Script cannot consume server sent events. |
| `listModels` | List models: GET `/v1/models`. |
| `agentGenerate` | Create one non-streaming Chat Completions response for an Agent turn. Maps the native tool call and usage fields into Script's Agent model-turn contract. Optional `configuration` forwards supported Chat Completions inference options; agent-controlled fields such as `model`, `messages`, `tools`, `tool_choice`, `parallel_tool_calls`, and `stream` are always set by the app. |

Invalid native-operation input throws `OPENAI_INVALID_INPUT: <reason>`. Non-2xx responses throw `OPENAI_REQUEST_FAILED: <status> <message>` with the API key redacted. `agentGenerate` maps provider outcomes to `MODEL_UNSUPPORTED`, `MODEL_REJECTED`, `MODEL_PROTOCOL_INVALID`, or `MODEL_OUTCOME_UNCERTAIN`; it accepts exactly one native function tool call and maps its parsed JSON arguments and native token usage into Script's Agent model-turn contract. Native operations return successful response bodies unchanged.

## API references

- [Create a chat completion](https://platform.openai.com/docs/api-reference/chat/create)
- [List models](https://platform.openai.com/docs/api-reference/models/list)
- [Authentication](https://platform.openai.com/docs/api-reference/authentication)
