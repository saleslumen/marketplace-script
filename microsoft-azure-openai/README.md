# Microsoft Azure OpenAI

Azure OpenAI operations for a Saleslumen Marketplace app. Each operation is one function. `http.js` is shared request code. A successful call returns the Azure response body. An empty body returns no value.

## Connection

The connection kind is `OAUTH`. The connection key is `azure`. The display label is `Azure OpenAI`. Authorization mode is `USER`, and the connection is required.

Connect the Microsoft user this app uses for Azure OpenAI. The installation supplies the resource endpoint.

Scopes:

- `https://cognitiveservices.azure.com/.default`
- `offline_access`

Register the OAuth client, then copy the redirect URI from Saleslumen Marketplace onto that client.

## Configuration

| Key | Type | Required |
| --- | --- | --- |
| `endpoint` | outbound_origin | yes |
| `deployment` | string | yes |
| `apiVersion` | string | no |

`endpoint` is the Azure OpenAI `https` origin. `deployment` is the default deployment for `generate`. When `apiVersion` is omitted, the operations use the API version built into the source.

## Operations

| Operation | What it does |
| --- | --- |
| `generate` | Create a chat completion. Pass the documented Azure request body unchanged; an optional deployment name overrides the configured deployment. Returns the Azure response body unchanged, including tool calls and usage when present. |
| `agentGenerate` | Create one chat completion for an Agent turn. The `model` argument is the Azure deployment name; maps one native tool call and usage into Script's Agent model-turn contract. |

The JSDoc on each function is the parameter and error contract. Successful JSON responses return the parsed body unchanged; a non-JSON body returns as text, and an empty body returns no value.

`generate` uses the Azure OpenAI data plane deployment chat completions route and `api-version` query parameter. The endpoint must be the resource HTTPS origin; its `outbound_origin` installation field grants only that configured destination. The optional API version is sent as documented and defaults to `2024-10-21`.

## Agent integration

`agentGenerate` uses the installation's `endpoint` outbound origin and the `model` argument as the deployment name. Its manifest grants the Agent operation a POST request only under `/openai/deployments/` at that configured origin. The native `generate` operation remains a separate call operation and returns the Azure response unchanged.

## API references

- [Azure OpenAI REST API reference](https://learn.microsoft.com/en-us/azure/ai-services/openai/reference)
- [Azure OpenAI chat REST reference](https://learn.microsoft.com/en-us/rest/api/aifoundry/azureopenai/chat)

Microsoft documents Microsoft Entra bearer-token authentication with the `https://cognitiveservices.azure.com/.default` scope, the deployment-scoped route used here, JSON chat completion request and response bodies, tool calls, and token usage. Non-2xx responses remain errors with the HTTP status and Azure error body; successful JSON bodies are returned without translation.
