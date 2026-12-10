# PostLayer deployment

Production checklist for Vercel + Supabase + job scheduler. Pair with [META_APP_REVIEW.md](./META_APP_REVIEW.md).

## Git source (Vercel)

| Role | URL |
| --- | --- |
| **Deploy / Vercel import** | https://github.com/algominds35/postlayer |
| Development (Origin) | `https://origin.cursor.com/git/algomind6/postlayer.git` |

Import **GitHub** `algominds35/postlayer` into Vercel (not Origin). Production deploys from GitHub `main` once that branch holds the Phase 1–5 tip (includes `package.json`, Next.js App Router under `src/`, migrations `001`–`005`).

**Honesty:** Connecting the GitHub repo to Vercel does **not** make Meta OAuth/publish or Stripe Checkout live. Those stay blocked until Dashboard credentials and production HTTPS are configured below.

## Architecture (production)

```
Browser / API clients
        │
        ▼
   Vercel (Next.js App Router)
        │
        ├── Supabase Auth (sessions)
        ├── Supabase Postgres (RLS + service role for /v1, jobs, Meta callbacks)
        ├── Meta Graph (OAuth + publish; tokens encrypted at rest)
        ├── Stripe (optional; checkout + Customer Portal + webhooks)
        └── S3-compatible storage (optional; public HTTPS media URLs)
        │
        ▼
   Cron / worker → POST /api/internal/jobs/process (SCHEDULER_SECRET)
```

## 1. Supabase

1. Create a project; note URL, anon key, service role key.
2. Auth → URL configuration:
   - Site URL = `https://YOUR_DOMAIN`
   - Redirect URLs include `https://YOUR_DOMAIN/api/auth/callback`
3. SQL editor (or CLI) — apply in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_phase2_meta.sql`
   - `supabase/migrations/003_phase3_api.sql`
   - `supabase/migrations/004_phase4_security.sql`
   - `supabase/migrations/005_phase5_stripe.sql` (billing customers / subscriptions)
   - `supabase/migrations/006_phase6_waitlist.sql` (beta waitlist emails for `/waitlist`)
4. Confirm RLS policies are enabled (migrations set them). Service role bypasses RLS for `/v1`, Meta callbacks, Stripe webhooks, and `POST /api/waitlist` — keep the key server-only.

## 2. Vercel

1. In [Vercel](https://vercel.com/new): **Import** → GitHub → `algominds35/postlayer` → Production Branch **`main`**.
2. **Framework Preset: Next.js** (required). Do **not** leave Framework as Auto or Python. Auto can mis-detect Python from `packages/sdk-python/pyproject.toml` (SDK stub only — not the app). Root `vercel.json` pins `"framework": "nextjs"`, `"buildCommand": "npm run build"`, `"installCommand": "npm install"`, and `"outputDirectory": ".next"` so Vercel does not look under `packages/sdk-python/.next`. Still confirm the UI preset is **Next.js** and **Root Directory** is `/` (repo root), not `packages/sdk-python`.
3. Root directory `/`; confirm `package.json` and `vercel.json` are at the repo root after the GitHub mirror / zip upload lands.
4. Set environment variables (names from `.env.example` — paste values in the Vercel UI only):

| Name | Notes |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | `https://YOUR_DOMAIN` (no trailing slash) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only |
| `TOKEN_ENCRYPTION_KEY` | Strong 32-byte hex/base64 or long passphrase |
| `META_APP_ID` / `META_APP_SECRET` | Meta app |
| `META_OAUTH_REDIRECT_URI` | `https://YOUR_DOMAIN/api/oauth/meta/callback` |
| `SCHEDULER_SECRET` | Long random string for job processor |
| `S3_*` | Optional until uploads are wired |
| `STRIPE_SECRET_KEY` | Optional until billing; server only |
| `STRIPE_WEBHOOK_SECRET` | Stripe Dashboard → Webhooks signing secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Publishable key (Checkout UI optional) |
| `STRIPE_PRICE_DEVELOPER` / `_GROWTH` / `_BUSINESS` / `_SCALE` | Recurring Price IDs |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional Google Search Console verification token (meta tag via Next.js `metadata.verification`) |

5. Deploy production. Custom domain + HTTPS required for Meta OAuth.
6. Smoke: `GET https://YOUR_DOMAIN/api/v1/health` and marketing `/privacy`, `/terms`, `/data-deletion`, `/sitemap.xml`, `/guides`, `/waitlist`.
7. Waitlist: after migration `006`, `POST /api/waitlist` with `{ "email": "…" }` persists to `beta_waitlist`. Without Supabase service role, production returns `503` with setup instructions; local/dev may append `.data/waitlist.jsonl`.

### Vercel next steps (checklist)

1. Ensure GitHub `main` (or uploaded zip) has the full stack (`package.json`, `vercel.json`, `src/`, `supabase/migrations`).
2. Import with **Framework Preset = Next.js** (avoid Python from `packages/sdk-python/pyproject.toml`); deploy once with placeholder-safe public env if needed; expect auth/Meta/Stripe flows to fail until real secrets exist.
3. Apply Supabase migrations `001`–`006`, then fill every required env var in the table above (optional: `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`).
4. Attach custom domain + HTTPS; update Meta callback URLs and Supabase Auth redirect URLs to that origin.
5. Wire scheduler (cron/worker) with `SCHEDULER_SECRET`.
6. Only after Meta app + tokens: test connect/publish. Only after Stripe Dashboard prices/webhook: test checkout — **do not claim either is live beforehand**.

## 3. Meta App Dashboard

Point callbacks at the **same** production origin:

- OAuth redirect: `https://YOUR_DOMAIN/api/oauth/meta/callback`
- Deauthorize: `https://YOUR_DOMAIN/api/meta/deauthorize`
- Data deletion: `https://YOUR_DOMAIN/api/meta/data-deletion`
- Privacy / Terms URLs: `https://YOUR_DOMAIN/privacy`, `https://YOUR_DOMAIN/terms`

## 4. Cron / scheduler for durable jobs

Scheduled posts use Postgres `job_queue`. Something must call the processor periodically.

### Option A — Vercel Cron (recommended if available)

Add a cron that POSTs with the shared secret (example `vercel.json` fragment — adjust for your plan):

```json
{
  "crons": [
    {
      "path": "/api/internal/jobs/process",
      "schedule": "*/1 * * * *"
    }
  ]
}
```

If the route expects `Authorization: Bearer $SCHEDULER_SECRET`, use a thin wrapper route or an external cron that can set headers. The stock processor route authenticates via bearer secret — prefer Option B/C when Vercel Cron cannot attach custom headers.

### Option B — External cron (curl)

```bash
curl -X POST "https://YOUR_DOMAIN/api/internal/jobs/process" \
  -H "Authorization: Bearer $SCHEDULER_SECRET"
```

Schedule every 1 minute (or your latency budget).

### Option C — Long-running poller

```bash
SCHEDULER_SECRET=… APP_URL=https://YOUR_DOMAIN npm run worker:scheduler
```

Run on a small always-on host (Fly, Railway, systemd). Do not expose `SCHEDULER_SECRET`.

## 5. Production checklist

- [ ] HTTPS custom domain live
- [ ] Env vars set on Vercel (no secrets in git)
- [ ] Migrations `001`–`006` applied (006 = beta waitlist)
- [ ] Supabase Auth redirect URLs match production
- [ ] Meta OAuth + deauth + data-deletion URLs match production
- [ ] `TOKEN_ENCRYPTION_KEY` set **before** any Meta connect
- [ ] Privacy, terms, data-deletion pages reachable
- [ ] Scheduler authenticated and running
- [ ] Test connect + publish with a real Page + IG professional account
- [ ] Confirm disconnect / deauthorize clears tokens
- [ ] Confirm `/data-deletion/status?code=` after a Meta deletion test
- [ ] API key created; `/v1` publish works; foreign workspace ids 404
- [ ] Rate limit / plan limit errors return structured codes (not blank 500s)
- [ ] Logs do not contain access tokens or API keys

## Reviewer demonstration environment

Configure a stable demo for Meta App Review (and internal QA). **Do not fabricate posts, analytics, or credentials.**

### What to configure

1. Production (or dedicated staging) HTTPS URL registered in the Meta app.
2. Supabase + all required env vars above.
3. One demo workspace with:
   - PostLayer user: email/password shared **privately** with Meta reviewers
   - Connected Instagram professional + Facebook Page owned by the reviewer test Facebook user (or a dedicated test BM account)
4. At least one **public HTTPS JPEG** URL Meta can fetch (host on a real CDN/S3 public object). Paste into Create Post during the screencast.
5. Optional API key for Playground / `/v1` demo — create in dashboard; show once; do not commit.
6. Optional: scheduler running if the screencast includes scheduled publish.

### Expected flows (no fake success)

| Flow | Expected |
| --- | --- |
| Connect | Facebook Login → select Page/IG → account shows **connected** |
| Publish IG | Requires `mediaUrls[0]` HTTPS image; Graph success → external id; Graph error → failed with message |
| Publish FB | Text and/or photo URL; Page token; same honesty rules |
| Disconnect | Tokens null; status disconnected |
| Meta data deletion | Callback returns confirmation code; status page shows completed/failed |
| `/v1` without key | `401 missing_api_key` |
| Bad media URL (localhost) | `400` SSRF/validation error |

### What Meta reviewers need

See **Reviewer instructions** in `META_APP_REVIEW.md`: PostLayer login, Facebook test user with Page + linked IG, step list, screencast covering connect → publish → privacy/deletion.

## 6. Stripe Dashboard (billing)

Required before live checkout (until then the Usage and Billing page shows an honest “Configure Stripe” empty state — never a fake paid plan):

1. Create Products + monthly Prices for Developer ($29), Growth ($99), Business ($299), Scale ($999). Enterprise stays custom / sales.
2. Copy each Price ID into `STRIPE_PRICE_*` env vars.
3. Set `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
4. Add webhook endpoint: `https://YOUR_DOMAIN/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`
   - Copy signing secret → `STRIPE_WEBHOOK_SECRET`
5. Enable Customer Portal (Settings → Billing → Customer portal) for cancel / payment method updates.
6. Apply migration `005_phase5_stripe.sql`.

**Live checkout is untested** in environments without these credentials.

## Rollback / secrets rotation

- Rotate `META_APP_SECRET` → update Vercel → re-verify signed_request callbacks.
- Rotate `TOKEN_ENCRYPTION_KEY` only with a planned re-encrypt/reconnect of all social accounts (key change invalidates ciphertext).
- Revoke API keys in dashboard; hashed store means plaintext cannot be recovered.
- Rotate `SCHEDULER_SECRET` and update cron/worker simultaneously.
- Rotate Stripe keys / webhook secret in Dashboard + Vercel together; re-deliver recent events if needed.
