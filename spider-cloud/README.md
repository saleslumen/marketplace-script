# Spider.cloud

Scrape, crawl, and search the web using the [Spider.cloud](https://spider.cloud) API ([OpenAPI](https://spider.cloud/openapi.yaml)).

## Operations

- `scrapeWebsite`: Scrape a single URL (`POST /scrape`)
- `crawlWebsite`: Crawl a site starting from a URL (`POST /crawl`)
- `searchWeb`: Search the web (`POST /search`)

Each operation forwards the upstream JSON request body using Spider OpenAPI field names (`RequestParams` / `SearchRequestParams`). Successful responses are parsed upstream JSON with no wrapper. Non-success HTTP statuses throw `SPIDER_CLOUD_REQUEST_FAILED`.