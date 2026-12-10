# PostLayer Progress

Last updated: 2026-12-09 (Europe/Paris)

## Done (Phase 1)

- Next.js App Router scaffold (TypeScript, Tailwind, src/)
- Brand tokens, marketing pages, SEO, pricing UI
- Supabase clients, auth gate, SQL migration 001, dashboard foundation
- API Keys (hashed), Settings, Overview; social adapter contracts

## Done (Phase 2)

- Meta research notes + `META_APP_REVIEW.md` starter
- Instagram + Facebook adapters (real Graph calls; no fake success)
- Coming-soon registry for X, LinkedIn, TikTok, YouTube, Pinterest, Threads
- Secure OAuth: CSRF state hashing, AES-256-GCM token encryption, reconnect/disconnect, Page/IG account selection
- Connected Accounts dashboard + Create Post publish path
- S3-compatible upload scaffolding + media requirements UI
- Data deletion callback + deauthorize webhook (signed_request verification) + status page
- Migration `002_phase2_meta.sql`
- Unit tests; `.env.example` Meta/S3/encryption names

## Done (Phase 3)

- Versioned REST `/api/v1`: health, accounts, media, posts (publish/schedule/list/status/cancel), analytics (honest Meta insights), webhooks, OpenAPI
- API key auth (hashed), DB rate limits, usage counters, idempotency keys, duplicate-post fingerprinting, workspace isolation
- Durable `job_queue` + `claim_due_jobs` / worker script + `/api/internal/jobs/process`
- Shared publish path calling Phase 2 Meta adapters
- Searchable docs shell (quickstart, auth, errors, webhooks, limits, accounts, scheduling, examples)
- Dashboard: Playground, Request Logs, Scheduled Posts, Post History, Create Post (schedule), Webhooks
- Migration `003_phase3_api.sql`; `.env.example` `SCHEDULER_SECRET`

## Done (Phase 4)

- Polished `META_APP_REVIEW.md`: permissions = code scopes only, Tech Provider notes, screencast + reviewer instructions, deletion/deauth, readiness matrix
- `DEPLOYMENT.md`: Vercel + Supabase + cron/worker, production checklist, reviewer demo environment (no fabricated data)
- Security helpers: SSRF URL guards, log redaction, audit_events writer; webhook `verifyWebhookSignature`
- Wired media/webhook SSRF + audit into publish, webhooks, OAuth start, disconnect, API keys, Meta callbacks
- Review-ready `/privacy`, `/terms`, `/data-deletion` copy
- Migration `004_phase4_security.sql` (`audit_events`)
- Tests for SSRF, redaction, webhook verify

## Done (Phase 5 slice — free tools + SEO landings)

- Five browser-side free tools under `/tools` (character counter, payload validator, Instagram preview, API request generator, UTM builder)
- Twelve SEO/Ads landing pages (API, Instagram/Facebook live, TikTok/LinkedIn/YouTube coming soon, scheduling, MCP roadmap, AI/SaaS/agency/n8n)
- Honest platform claims only (live = Instagram + Facebook); MCP marked roadmap
- Sitemap updated; footer/platform/MCP cross-links; unit tests for tool libs

## Done (Phase 5 slice — Stripe billing foundation)

- Migration `005_phase5_stripe.sql` (`stripe_customers`, `stripe_subscriptions`)
- Signature-verified `/api/stripe/webhook` + checkout / Customer Portal session APIs (owners only)
- Usage and Billing dashboard wired to real plan + usage (honest “Configure Stripe” empty state)
- Server-side plan limits for API requests, posts, webhooks, connected accounts (graceful 402s)
- Conversion event stubs (registration / API key / first publish) — no tokens/PII
- `.env.example` Stripe var names; `DEPLOYMENT.md` Stripe Dashboard steps
- Unit tests: webhook HMAC + limit helpers

## Done (Phase 5 slice — MCP + automation prep)

- Local MCP stdio scaffold (`packages/mcp-server`, `npm run mcp`) wrapping `/api/v1` with workspace API key
- Tools: `list_accounts`, `prepare_post`, `publish_post` (approved), `schedule_post`, `get_post_status`
- Handler logic in `packages/mcp-server` (re-exported from `src/lib/mcp`); Meta consent / customer-key copy on `/mcp`, SEO landings, `/docs/mcp`
- Thin JS (`packages/sdk-js`) + Python (`packages/sdk-python`) SDK stubs
- Integration guides: `/integrations/n8n`, `/integrations/make`, `/integrations/zapier` (BYO HTTP + webhooks; native apps coming soon / not submitted)
- Out of scope kept honest: no Zapier/Make store submissions; no multi-platform beyond Meta

## Done (Phase 6 slice — organic SEO acquisition)

- Enriched SEO landings (sections, FAQs + JSON-LD, comparison tables, code samples, breadcrumbs, availability badges)
- New routes: `/guides`, `/social-media-webhooks`, `/alternatives/social-media-publishing-apis`, `/waitlist`
- Beta waitlist API + migration `006_phase6_waitlist.sql` (graceful without Supabase in local/dev)
- `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` hook; sitemap/nav/footer updates; `DEPLOYMENT.md` notes

## Outstanding (later phases)

- Remaining Phase 5: more networks; hosted MCP product; publish SDKs to registries
- Finish S3 SigV4 presigned PUT when AWS SDK/signer is added
- Live Meta App Review submission after credentials + screencast
- Live Stripe checkout (blocked on Dashboard products/prices/keys)
- Native n8n/Make/Zapier apps (intentionally not started)

## External dependencies

- Supabase project (URL, anon key, service role, migrations 001–006 applied)
- Production domain + hosting (e.g. Vercel) — see `DEPLOYMENT.md`
- Meta developer app (App ID/secret, OAuth + deauth + data-deletion URLs)
- `TOKEN_ENCRYPTION_KEY`
- `SCHEDULER_SECRET` (+ worker or cron)
- S3-compatible storage for public media URLs
- Meta Business / Tech Provider verification + Advanced Access
- Stripe secret + webhook secret + `STRIPE_PRICE_*` for paid tiers

## Untested / blocked without credentials

- Real email/password signup & session cookies against Supabase
- Workspace auto-create trigger on `auth.users`
- API key insert/list/revoke against live Postgres + RLS
- **Live Meta OAuth connect / account selection / reconnect**
- **Live Instagram image publish and Facebook Page publish**
- **Live `/v1` publish + scheduled worker delivery**
- Live S3 upload (presign not implemented; never faked)
- Meta App Review submission + screencast
- Live webhook HTTPS delivery + Meta insights permissions
- Live audit_events inserts against Postgres (migration 004)
- **Live Stripe Checkout / Customer Portal / webhook delivery** (keys missing)
