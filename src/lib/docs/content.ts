export type DocSection = {
  slug: string;
  title: string;
  summary: string;
  body: string;
  keywords: string[];
};

export const docSections: DocSection[] = [
  {
    slug: "quickstart",
    title: "Quickstart",
    summary: "Create a workspace, mint an API key, and publish through /v1.",
    keywords: ["start", "setup", "hello", "first", "key"],
    body: `## 1. Configure the environment

Copy \`.env.example\` → \`.env.local\` and set Supabase, \`TOKEN_ENCRYPTION_KEY\`, and Meta credentials. Apply migrations \`001\`–\`005\` (include Stripe tables if using billing). See also \`DEPLOYMENT.md\` and \`META_APP_REVIEW.md\`.

## 2. Create an API key

Sign in to the dashboard → **API Keys** → create a key. The plaintext \`pl_live_…\` value is shown once and stored hashed (SHA-256).

## 3. Health check

\`\`\`bash
curl -s "$APP_URL/api/v1/health" | jq
\`\`\`

## 4. List accounts

Connect Instagram/Facebook in **Connected Accounts** (OAuth), then:

\`\`\`bash
curl -s -H "Authorization: Bearer $POSTLAYER_API_KEY" \\
  "$APP_URL/api/v1/accounts" | jq
\`\`\`

## 5. Publish

\`\`\`bash
curl -s -X POST "$APP_URL/api/v1/posts" \\
  -H "Authorization: Bearer $POSTLAYER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: demo-$(date +%s)" \\
  -d '{
    "socialAccountIds": ["ACCOUNT_UUID"],
    "text": "Hello from PostLayer",
    "mediaUrls": ["https://example.com/photo.jpg"]
  }' | jq
\`\`\`

Successful responses include internal \`postId\` and platform \`externalPostId\` values. Failures return structured error codes — never a fake success.`,
  },
  {
    slug: "authentication",
    title: "Authentication",
    summary: "Dashboard sessions vs hashed customer API keys.",
    keywords: ["auth", "bearer", "api key", "security", "hash"],
    body: `## Dashboard

Email/password via Supabase Auth. Session cookies gate \`/dashboard\`.

## Public API (\`/api/v1\`)

Pass a workspace API key:

- \`Authorization: Bearer pl_live_…\`
- or \`X-Api-Key: pl_live_…\`

Keys are stored as SHA-256 hashes with prefix + last4 for display. Revoked keys return \`401 api_key_revoked\`.

### Workspace isolation

Every \`/v1\` query is scoped to the workspace that owns the API key. Cross-workspace IDs return \`404\`.

### Recommended headers

| Header | Purpose |
| --- | --- |
| \`Idempotency-Key\` | Replay-safe POST (24h TTL) |
| \`Content-Type\` | \`application/json\` for bodies |`,
  },
  {
    slug: "errors",
    title: "Errors",
    summary: "Structured error envelope and common codes.",
    keywords: ["error", "status", "retry", "429", "402"],
    body: `All error responses share:

\`\`\`json
{
  "success": false,
  "error": {
    "code": "rate_limited",
    "message": "…",
    "details": {}
  }
}
\`\`\`

### Common codes

| Code | HTTP | Meaning |
| --- | --- | --- |
| \`missing_api_key\` / \`invalid_api_key\` | 401 | Auth failure |
| \`rate_limited\` | 429 | Per-minute cap (see \`Retry-After\`) |
| \`plan_limit_*\` | 402 | Monthly plan quota |
| \`duplicate_post\` | 409 | Same fingerprint within 24h |
| \`idempotency_key_reused\` | 409 | Same key, different body |
| \`account_disconnected\` | 409/502 | Reconnect required |
| \`meta_not_configured\` | 503 | Missing Meta env |
| \`s3_presign_not_implemented\` | 501 | Upload signer not wired |
| \`https_required\` / \`private_or_reserved_host\` | 400 | Media/webhook URL failed SSRF checks |
| \`publish_failed\` | 502 | Upstream Graph error |

Publish never returns \`success: true\` unless Meta adapters confirm delivery.`
  },
  {
    slug: "webhooks",
    title: "Webhooks",
    summary: "Signed event delivery for publish lifecycle.",
    keywords: ["webhook", "callback", "signature", "events"],
    body: `## Create

\`POST /api/v1/webhooks\` with \`url\` + \`events\`. The signing secret (\`whsec_…\`) is returned **once** and encrypted at rest.

## Events

- \`post.scheduled\`
- \`post.published\`
- \`post.failed\`
- \`post.canceled\`
- \`account.disconnected\`

## Verifying signatures

Headers:

- \`X-PostLayer-Event\`
- \`X-PostLayer-Timestamp\`
- \`X-PostLayer-Signature: v1=<hex>\`

Signature = HMAC-SHA256(\`secret\`, \`{timestamp}.{rawBody}\`). Use \`verifyWebhookSignature\` in \`src/lib/webhooks/secrets.ts\` (timing-safe, skew window).

Webhook URLs must be HTTPS (or \`http://localhost\` for local testing). Private/link-local hosts are rejected (SSRF guard).

Delivery attempts are recorded in \`webhook_deliveries\` (dashboard + \`GET /api/v1/webhooks/{id}\`).`
  },
  {
    slug: "platform-limits",
    title: "Platform limits",
    summary: "Plan quotas and Meta media constraints.",
    keywords: ["limits", "quota", "instagram", "facebook", "rate"],
    body: `## PostLayer plan limits

Configured in \`src/config/pricing.ts\` (accounts, posts/month, API requests/month, scheduled posts, webhooks, seats, storage).

API enforcement:

- Fixed-window per-minute rate limit (DB-backed)
- Monthly API request + post counters (\`usage_counters\`)
- Webhook count per plan

## Meta media notes

Instagram image publish requires a public HTTPS JPEG URL Meta can fetch. Facebook Pages accept image URL or text-only feed posts.

See dashboard Media Library for current S3 status — uploads return honest \`501\` until SigV4 presign ships.`,
  },
  {
    slug: "account-connection",
    title: "Account connection",
    summary: "OAuth connect/reconnect for Instagram and Facebook.",
    keywords: ["oauth", "connect", "instagram", "facebook", "meta"],
    body: `API keys cannot start Meta OAuth by themselves (browser redirect + CSRF state).

1. Dashboard → **Connected Accounts** → Connect Instagram or Facebook
2. Meta Login → account selection → encrypted token storage
3. \`GET /api/v1/accounts\` lists connected accounts for the key's workspace
4. \`DELETE /api/v1/accounts/{id}\` disconnects (clears tokens)

Reconnect uses Meta \`auth_type=rerequest\`. Deauthorize / data-deletion callbacks remain at \`/api/meta/*\`.`,
  },
  {
    slug: "scheduling",
    title: "Scheduling & workers",
    summary: "DB-backed job queue that survives restarts.",
    keywords: ["schedule", "worker", "cron", "job_queue"],
    body: `## Create a scheduled post

\`POST /api/v1/posts\` with future \`scheduledAt\` (ISO-8601). Post status becomes \`scheduled\` and a \`job_queue\` row is inserted.

## Run the worker

Option A — long-running poller:

\`\`\`bash
SCHEDULER_SECRET=… APP_URL=http://localhost:3000 npm run worker:scheduler
\`\`\`

Option B — cron against the Next app:

\`\`\`bash
curl -X POST "$APP_URL/api/internal/jobs/process" \\
  -H "Authorization: Bearer $SCHEDULER_SECRET"
\`\`\`

Jobs are claimed with \`FOR UPDATE SKIP LOCKED\` (migration 003). Stale locks are requeued. Cancel via \`POST /api/v1/posts/{id}/cancel\` while status is \`scheduled\`.`,
  },
  {
    slug: "mcp",
    title: "MCP server (local scaffold)",
    summary: "Stdio MCP tools wrapping /v1 with your API key — not a hosted multi-agent product.",
    keywords: ["mcp", "agents", "tools", "cursor", "stdio"],
    body: `## Honest status

PostLayer includes a **local MCP scaffold** under \`packages/mcp-server\`. It is architecture prep for agent runtimes (e.g. Cursor MCP config), **not** a live hosted multi-agent SaaS and **not** a bypass of Meta consent.

- Tools authenticate with \`POSTLAYER_API_KEY\` (workspace key)
- Meta Instagram/Facebook accounts must already be connected in the dashboard
- \`publish_post\` / \`schedule_post\` require \`approved: true\`

## Tools

| Tool | Behavior |
| --- | --- |
| \`list_accounts\` | \`GET /v1/accounts\` |
| \`prepare_post\` | Local validation only |
| \`publish_post\` | \`POST /v1/posts\` when \`approved=true\` |
| \`schedule_post\` | \`POST /v1/posts\` + \`scheduledAt\` when \`approved=true\` |
| \`get_post_status\` | \`GET /v1/posts/{id}\` |

## Run locally

\`\`\`bash
export POSTLAYER_API_KEY=pl_test_…
export POSTLAYER_BASE_URL=http://localhost:3000
npm run mcp
\`\`\`

See \`packages/mcp-server/README.md\` and marketing page \`/mcp\`.

## SDKs & automations

- JS stub: \`packages/sdk-js\`
- Python stub: \`packages/sdk-python\`
- n8n / Make / Zapier: bring-your-own HTTP + webhooks — \`/integrations/n8n\`, \`/integrations/make\`, \`/integrations/zapier\``,
  },
  {
    slug: "examples",
    title: "Examples (JS / Python / cURL)",
    summary: "Copy-paste clients for the common flows.",
    keywords: ["javascript", "python", "curl", "sdk", "example"],
    body: `## cURL — schedule

\`\`\`bash
curl -X POST "$APP_URL/api/v1/posts" \\
  -H "Authorization: Bearer $POSTLAYER_API_KEY" \\
  -H "Content-Type: application/json" \\
  -H "Idempotency-Key: sched-1" \\
  -d '{
    "socialAccountIds": ["ACCOUNT_UUID"],
    "text": "Scheduled hello",
    "mediaUrls": ["https://example.com/photo.jpg"],
    "scheduledAt": "2030-01-15T15:00:00.000Z"
  }'
\`\`\`

## JavaScript (fetch)

\`\`\`js
const res = await fetch(\`\${process.env.APP_URL}/api/v1/posts\`, {
  method: "POST",
  headers: {
    Authorization: \`Bearer \${process.env.POSTLAYER_API_KEY}\`,
    "Content-Type": "application/json",
    "Idempotency-Key": crypto.randomUUID(),
  },
  body: JSON.stringify({
    socialAccountIds: [process.env.ACCOUNT_ID],
    text: "Hello from JS",
    mediaUrls: ["https://example.com/photo.jpg"],
  }),
});
console.log(await res.json());
\`\`\`

## Python

\`\`\`python
import os, uuid, requests

r = requests.post(
    f"{os.environ['APP_URL']}/api/v1/posts",
    headers={
        "Authorization": f"Bearer {os.environ['POSTLAYER_API_KEY']}",
        "Idempotency-Key": str(uuid.uuid4()),
    },
    json={
        "socialAccountIds": [os.environ["ACCOUNT_ID"]],
        "text": "Hello from Python",
        "mediaUrls": ["https://example.com/photo.jpg"],
    },
    timeout=60,
)
print(r.status_code, r.json())
\`\`\``,
  },
];

export function getDocSection(slug: string) {
  return docSections.find((s) => s.slug === slug) ?? null;
}

export function searchDocs(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return docSections;
  return docSections.filter((s) => {
    const hay = [s.title, s.summary, s.body, ...s.keywords].join(" ").toLowerCase();
    return q.split(/\s+/).every((part) => hay.includes(part));
  });
}
