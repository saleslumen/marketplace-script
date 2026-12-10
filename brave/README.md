# Brave Search

Brave Search API (web search). Each operation is one function and returns the Brave response body unchanged. `http.js` is shared request code.

## Connection

The connection kind is `API_KEY`. The connection key is `brave`. The display label is `Brave Search`. The connection is required.

Paste the Brave Search subscription token from the Brave Search API dashboard. The app sends it as the `X-Subscription-Token` header. The app calls `https://api.search.brave.com/res`.

## Configuration

This app has no installation settings.

## Operations

| Operation | Brave path | Documentation |
| --- | --- | --- |
| `searchWeb` | `GET /v1/web/search` | https://api-dashboard.search.brave.com/documentation/services/web-search |
| `searchWebPost` | `POST /v1/web/search` | https://api-dashboard.search.brave.com/documentation/services/web-search |

Query or body fields use Brave's `WebSearchParameters` names (`q`, `country`, `search_lang`, `ui_lang`, `count`, `offset`, `safesearch`, `spellcheck`, `freshness`, `text_decorations`, `result_filter`, `units`, `goggles_id`, `goggles`, `extra_snippets`, `enable_rich_callback`, `include_fetch_metadata`, `operators`, `operators_fallback`). Optional location headers use Brave's names (`x-loc-lat`, `x-loc-long`, `x-loc-timezone`, `x-loc-city`, `x-loc-state`, `x-loc-state-name`, `x-loc-country`, `x-loc-postal-code`).

## Errors

Invalid input throws `BRAVE_INVALID_INPUT: <reason>`. A non-2xx Brave response throws `BRAVE_REQUEST_FAILED: <status> <message>`. A successful response body that is not JSON throws `BRAVE_INVALID_RESPONSE: expected JSON`. The subscription token is not included in these errors.