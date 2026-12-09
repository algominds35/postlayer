# @postlayer/mcp-server

Local **Model Context Protocol** scaffold for PostLayer. Tools call the existing `/api/v1` REST API with **your workspace API key** — not Meta app secrets, and not a hosted multi-agent product.

## What this is / is not

| Is | Is not |
| --- | --- |
| Stdio MCP server for local agents / Cursor | A live SaaS “agents post everywhere” product |
| Thin wrapper over `/v1` (same Meta Instagram + Facebook limits) | A bypass of Meta OAuth consent |
| `publish_post` / `schedule_post` gated by `approved=true` | Auto-publish without confirmation |

Accounts must already be connected in the PostLayer dashboard (Meta Login). MCP cannot start OAuth.

## Tools

- `list_accounts` — `GET /v1/accounts`
- `prepare_post` — local payload validation (no network write)
- `publish_post` — `POST /v1/posts` (requires `approved: true`)
- `schedule_post` — `POST /v1/posts` with `scheduledAt` (requires `approved: true`)
- `get_post_status` — `GET /v1/posts/{id}`

## Run locally

1. Start the PostLayer Next app (`npm run dev`) with Supabase + a workspace API key.
2. From the **repository root**:

```bash
export POSTLAYER_API_KEY=pl_test_your_key
export POSTLAYER_BASE_URL=http://localhost:3000   # or NEXT_PUBLIC_APP_URL
npm run mcp
```

Or:

```bash
node packages/mcp-server/src/index.mjs
```

### Cursor / MCP client config example

```json
{
  "mcpServers": {
    "postlayer": {
      "command": "npm",
      "args": ["run", "mcp"],
      "cwd": "/absolute/path/to/postlayer",
      "env": {
        "POSTLAYER_API_KEY": "pl_live_…",
        "POSTLAYER_BASE_URL": "https://your-deployment.example"
      }
    }
  }
}
```

## Smoke test (newline JSON)

With the server on stdio:

```bash
printf '%s\n' '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{}}' \
  '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}' \
  | POSTLAYER_API_KEY=pl_test_x npm run mcp
```

## Source of truth

Tool handler logic lives in this package (`src/client.ts`, `src/tools.ts`) and is covered by Vitest mocks. `src/lib/mcp/` in the Next app re-exports the same modules for app/docs imports.
