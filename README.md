# PostLayer

**One API. Every social network.**

Premium developer-first social media infrastructure. Connect, publish, schedule, and manage social accounts through a unified API for developers, SaaS companies, and AI agents.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase Auth + PostgreSQL
- Modular `src/adapters/social` — **Meta Instagram + Facebook live**; other networks coming soon
- Versioned REST API under `/api/v1` with hashed API keys, rate limits, idempotency, and DB-backed scheduling

## Status

Phases 1–5 slices: marketing site, auth, Meta OAuth/publish, **unified `/v1` publishing API**, durable scheduler, docs + playground, App Review packet, free tools/SEO landings, Stripe billing foundation, **local MCP scaffold + SDK stubs + automation guides**. See [PROGRESS.md](./PROGRESS.md), [META_APP_REVIEW.md](./META_APP_REVIEW.md), and [DEPLOYMENT.md](./DEPLOYMENT.md).

## Local setup

1. Copy env template:

```bash
cp .env.example .env.local
```

2. Create a Supabase project and set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (required for `/v1` API key auth, Meta callbacks, job claiming)
- `NEXT_PUBLIC_APP_URL` (e.g. `http://localhost:3000`)
- `TOKEN_ENCRYPTION_KEY` (required before connecting Meta accounts / webhook secrets)
- `META_APP_ID` / `META_APP_SECRET` / optional `META_OAUTH_REDIRECT_URI`
- `SCHEDULER_SECRET` (required to run the job worker)
- Optional `S3_*` for media hosting

3. Apply SQL migrations in the Supabase SQL editor (or CLI):

- [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql)
- [`supabase/migrations/002_phase2_meta.sql`](./supabase/migrations/002_phase2_meta.sql)
- [`supabase/migrations/003_phase3_api.sql`](./supabase/migrations/003_phase3_api.sql)
- [`supabase/migrations/004_phase4_security.sql`](./supabase/migrations/004_phase4_security.sql)
- [`supabase/migrations/005_phase5_stripe.sql`](./supabase/migrations/005_phase5_stripe.sql) (billing)

4. In Supabase Auth settings, configure Site URL + Redirect `…/api/auth/callback`.

5. In Meta App Dashboard, register:

- OAuth redirect: `{APP_URL}/api/oauth/meta/callback`
- Deauthorize: `{APP_URL}/api/meta/deauthorize`
- Data deletion: `{APP_URL}/api/meta/data-deletion`

6. Install and run:

```bash
npm install
npm run dev
```

## Scheduler worker (durable jobs)

Scheduled posts are stored in Postgres (`posts` + `job_queue`). Restarts do not drop work.

**Option A — poller:**

```bash
SCHEDULER_SECRET=dev-secret APP_URL=http://localhost:3000 npm run worker:scheduler
```

**Option B — cron** against the Next app:

```bash
curl -X POST "$APP_URL/api/internal/jobs/process" \
  -H "Authorization: Bearer $SCHEDULER_SECRET"
```

## Public API

- Docs: [`/docs`](./src/app/(marketing)/docs)
- OpenAPI: `GET /api/v1/openapi.json`
- Auth: `Authorization: Bearer pl_live_…` (keys hashed at rest)
- Never invents successful publishes — Meta adapter results only

## MCP server (local scaffold)

Stdio MCP tools wrap `/api/v1` with **your workspace API key**. Not a hosted multi-agent product; Meta OAuth consent stays in the dashboard.

```bash
export POSTLAYER_API_KEY=pl_test_your_key
export POSTLAYER_BASE_URL=http://localhost:3000
npm run mcp
```

Details: [`packages/mcp-server/README.md`](./packages/mcp-server/README.md), [`/mcp`](./src/app/(marketing)/mcp), [`/docs/mcp`](./src/lib/docs/content.ts).

## SDK stubs & automations

- JS: [`packages/sdk-js`](./packages/sdk-js) · Python: [`packages/sdk-python`](./packages/sdk-python)
- n8n / Make / Zapier BYO guides: `/integrations/n8n`, `/integrations/make`, `/integrations/zapier`

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run worker:scheduler` | Poll `/api/internal/jobs/process` |
| `npm run mcp` | Local MCP stdio server |

## Untested without credentials

Auth/signup, workspace bootstrap, API keys against Postgres, **live Meta OAuth/publish**, live `/v1` against Supabase, webhook delivery to a real URL, Meta insights, and S3 uploads require real credentials. Missing env yields clear errors — never fake success.
