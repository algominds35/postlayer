# @postlayer/sdk (JavaScript stub)

Thin client for PostLayer’s versioned REST API (`/api/v1`). Authenticates with a **workspace API key** from the dashboard.

> **Status:** stub / architecture prep. Layout is publishable-shaped (`package.json` exports + types) but not published to npm yet. Prefer the OpenAPI document at `/api/v1/openapi.json` for codegen until a stable release.

## Install (local path)

```bash
npm install ./packages/sdk-js
```

## Usage

```js
import { PostLayer } from "@postlayer/sdk";

const pl = new PostLayer({
  apiKey: process.env.POSTLAYER_API_KEY,
  baseUrl: process.env.POSTLAYER_BASE_URL || "http://localhost:3000",
});

const { accounts } = await pl.listAccounts();
await pl.createPost({
  socialAccountIds: [accounts[0].id],
  text: "Hello from the JS stub",
  mediaUrls: ["https://example.com/photo.jpg"],
  idempotencyKey: crypto.randomUUID(),
});
```

## Auth

- `Authorization: Bearer pl_live_…` (or `pl_test_…`)
- Never put Meta app secrets in clients — connect IG/FB via the dashboard OAuth flow

## See also

- Python stub: `packages/sdk-python`
- MCP scaffold: `packages/mcp-server`
- Docs: `/docs` and `/docs/examples`
