# Contributing

This repository uses the MIT License in `LICENSE`.

Add a project directory with `appsscript.json`, the source, `README.md`, and an optional standalone `icon.svg`. Leave client secrets, access tokens, refresh tokens, and authorization codes out of the pull request.

## Vendor apps

Each vendor directory is that vendor's API, written as the vendor's own engineers would publish it:

- One function per documented endpoint, named after the documented operation.
- Inputs use the vendor's documented field names. No aliases or fallback names.
- A successful native API operation returns the vendor's response body unchanged. Never strip, redact, rename, or reshape response fields, including fields that hold passwords or tokens.
- An `agentGenerate` model operation is a separate adapter for Script's Agent model-turn contract. It maps only the documented provider fields that supply the required Script fields; it does not change the native operation or claim that the provider returned Script's shape.
- Error messages may remove the connection's own credential (API key, bearer token, signing secret) when the vendor echoes it.
- No operation combines several endpoints, applies workflow policy, or names another vendor or a Saleslumen concept. Workflows compose vendor calls.
