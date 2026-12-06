# Browserless

Browserless REST API operations for rendered HTML and CSS-selector scraping.

## Connection and configuration

The required user API key connection is `browserless`. Browserless REST requests require the key in the `token` query parameter. The installation supplies an `endpoint` HTTPS origin, such as `https://production-sfo.browserless.io`; select the region or Browserless host for the account.

## Operations

| Operation | API operation |
| --- | --- |
| `content` | Render a page and return HTML: POST `/content`. Pass the documented `url` or `html` request body. |
| `scrape` | Extract page data with CSS selectors: POST `/scrape`. Pass the documented `url` or `html` and `elements` request body. |

Pass an optional top-level `query` object on either operation to set documented Browserless query parameters (`timeout`, `blockAds`, `launch`, `proxy`, `trackingId`, and others in the OpenAPI reference). The connection API key is always sent as `token`; values in `query.token` are ignored. All other request fields are forwarded in the JSON body unchanged.

`content` returns the rendered HTML response text. `scrape` returns the parsed JSON response body unchanged. Errors do not expose the API token.

## API references

- [Browserless REST APIs and authentication](https://docs.browserless.io/rest-apis/intro)
- [/content](https://docs.browserless.io/open-api/chromium-content)
- [/scrape](https://docs.browserless.io/open-api/scrape)