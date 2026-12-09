# Meta App Review — PostLayer

Living packet for Instagram + Facebook permission review. **Do not mark review-ready or claim Live success until connect + publish is verified with real Meta credentials on a production HTTPS domain.**

## Product summary (use this language in App Review)

PostLayer is **third-party social publishing infrastructure**. Businesses and developers connect **their own** Instagram professional accounts and Facebook Pages, then publish **content they own** through:

1. The PostLayer dashboard (**Connected Accounts** → **Create Post**)
2. The versioned REST API (`/api/v1/posts`)

PostLayer does **not**:

- Scrape public Instagram/Facebook content
- Auto-post without an authenticated user action (dashboard) or authenticated API key call
- Request Ads Manager tools, Messenger, or unrelated Graph products in this phase
- Fake successful publishes when Meta returns an error

PostLayer **is** a Tech Provider–style publishing layer: the customer grants Page/IG permissions; PostLayer stores encrypted tokens and calls Meta Content Publishing / Pages APIs on their behalf.

## App setup checklist

1. Create a Meta app at [developers.facebook.com](https://developers.facebook.com/) — type **Business**.
2. Add products:
   - **Facebook Login for Business** (or Facebook Login with Business features)
   - **Instagram** → Instagram API with Facebook Login (Content Publishing)
3. App mode: start in **Development**; move to **Live** only after Advanced Access where required.
4. Apply Supabase migrations `001`–`004` (schema, Meta OAuth, API/jobs, audit events).
5. Deploy PostLayer on **HTTPS** (Vercel or equivalent). OAuth redirects and Meta callbacks require HTTPS.
6. Set all env vars listed below (names only in `.env.example`; never commit secrets).

## Environment variables

| Variable | Required for review | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_URL` | Yes | Public HTTPS origin (canonicals, default redirects) |
| `META_APP_ID` | Yes | Meta App ID |
| `META_APP_SECRET` | Yes | Meta App Secret (server only; never client) |
| `META_OAUTH_REDIRECT_URI` | Recommended | Exact OAuth redirect; defaults to `{APP_URL}/api/oauth/meta/callback` |
| `TOKEN_ENCRYPTION_KEY` | Yes | AES-256-GCM key for OAuth tokens + webhook secrets at rest |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Auth + DB |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Browser/server user client |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | `/v1` key auth, Meta callbacks, job claiming, deletion status |
| `SCHEDULER_SECRET` | For scheduled demo | Authenticates job worker / cron |
| `S3_*` / `S3_PUBLIC_BASE_URL` | For upload path | Public HTTPS `image_url` hosting (SigV4 presign may still be pending) |

`.env.example` lists **names only** — no secret values.

## Redirect & callback URLs (exact)

Register these on the Meta App Dashboard (Facebook Login settings + App settings):

| Use | Path |
| --- | --- |
| Valid OAuth redirect URI | `{APP_URL}/api/oauth/meta/callback` |
| Deauthorize callback URL | `{APP_URL}/api/meta/deauthorize` |
| Data deletion request URL | `{APP_URL}/api/meta/data-deletion` |

Also publish (required for review / platform compliance):

| Page | Path |
| --- | --- |
| Privacy policy | `{APP_URL}/privacy` |
| Terms of service | `{APP_URL}/terms` |
| User data deletion instructions | `{APP_URL}/data-deletion` |
| Deletion status | `{APP_URL}/data-deletion/status?code=…` |

## Permissions & justifications (only what code requests)

Scopes are defined in `src/lib/meta/env.ts` (`META_INSTAGRAM_SCOPES`, `META_FACEBOOK_SCOPES`). Do **not** request extras “just in case.”

### Instagram connect (`meta_instagram`)

| Permission | Why PostLayer needs it | Code use |
| --- | --- | --- |
| `pages_show_list` | List Pages the user manages so they can pick the Page linked to IG | `GET /me/accounts` during OAuth callback |
| `pages_read_engagement` | Required by Meta alongside IG Content Publishing via Facebook Login; confirms Page linkage | Account discovery / Page context |
| `pages_manage_posts` | Page token path used for IG publish containers | Publishing adapter |
| `instagram_basic` | Read IG professional identity (id, username) for selection UI | Discovery + Connected Accounts display |
| `instagram_content_publish` | Create media containers + publish to the user’s IG professional account | `POST /{ig-user-id}/media` + `media_publish` |

### Facebook Page connect (`meta_facebook`)

| Permission | Why PostLayer needs it | Code use |
| --- | --- | --- |
| `pages_show_list` | List Pages for account selection | `GET /me/accounts` |
| `pages_read_engagement` | Page context / engagement read paired with manage posts | Account discovery |
| `pages_manage_posts` | Publish photos/text as the selected Page when the user/API requests publish | `POST /{page-id}/photos` or `/feed` |

### Explicitly **not** requested in this phase

- `ads_management` / `ads_read` / Ads API
- Messenger, WhatsApp, Instagram Messaging
- `pages_read_user_content` (optional later for moderation)
- `business_management` — only if Business Manager–granted Page roles block listing/publish; request then with a separate justification

## Business / Tech Provider verification notes

1. Complete **App settings → Basic** (icon, privacy URL, terms URL, category).
2. Complete **Business verification** / **Tech Provider** steps Meta shows for your app use case when requesting Advanced Access for publishing permissions. Use accurate “publishing on behalf of businesses who connect their own accounts” language — not scraping or consumer social listening.
3. Ensure the legal entity, support email, and privacy contact match the live site (`privacy@postlayer.dev` on the privacy page until replaced with the production contact).
4. Domains: add the production domain under App Domains; Valid OAuth Redirect URIs must match `META_OAUTH_REDIRECT_URI` / `{APP_URL}/api/oauth/meta/callback` **exactly**.

## Security controls (review talking points)

| Control | Implementation |
| --- | --- |
| Encrypted tokens at rest | AES-256-GCM (`TOKEN_ENCRYPTION_KEY`); plaintext never stored |
| Hashed API keys | SHA-256; prefix + last4 for display only |
| Workspace isolation | All dashboard + `/v1` queries scoped by workspace membership / key ownership |
| OAuth CSRF state | Opaque state hashed in `oauth_states`, bound to user + workspace, single-use, TTL |
| Rate limits | DB-backed buckets per workspace/API key + plan limits |
| Input validation | Zod on API/dashboard bodies; media/webhook URL SSRF guards |
| Audit logs | `audit_events` (migration `004`) for OAuth, keys, webhooks, publish, Meta callbacks |
| Meta signed_request | HMAC-SHA256 verify on deauthorize + data deletion (`parseSignedRequest`) |
| Outbound webhook signatures | HMAC `X-PostLayer-Signature: v1=…` + timestamp; `verifyWebhookSignature` for receivers |
| Token redaction | `src/lib/security/redact.ts` — never log bearer tokens / Meta EAAB / API keys |
| SSRF protections | `assertSafeHttpUrl` / `assertSafeMediaUrls` / `assertSafeWebhookUrl` reject private/localhost/metadata hosts |
| Honest errors | Missing env or Meta Graph failure → structured error; **never** fake publish success |

Unit tests cover encryption, API key hashing, signed_request, webhook sign/verify, SSRF URL checks, and redaction.

## Data deletion & deauthorization

### Deauthorize (`POST /api/meta/deauthorize`)

1. Meta POSTs `signed_request`.
2. PostLayer verifies HMAC with `META_APP_SECRET`.
3. Clears `access_token_encrypted` / `refresh_token_encrypted` and sets `status=disconnected` for rows matching `meta_user_id`.
4. Writes audit action `meta.deauthorize`.

### Data deletion (`POST /api/meta/data-deletion`)

1. Verifies `signed_request`.
2. Inserts `data_deletion_requests` with a confirmation code.
3. Clears Meta-linked tokens / disconnects accounts for that app-scoped user.
4. Responds `{ url, confirmation_code }` per Meta’s required shape.
5. Status UI: `/data-deletion/status?code=…`.

### User-initiated deletion

Documented at `/data-deletion` (email request + Meta Apps and Websites path).

## Screencast checklist (record before submit)

Record a continuous walkthrough (or clearly labeled segments) showing:

1. **Landing / product identity** — PostLayer as publishing infrastructure (not a personal consumer app).
2. **Login** — reviewer test user signs into PostLayer (email/password).
3. **Connect Instagram** — Dashboard → Connected Accounts → Connect Instagram → Facebook Login → grant listed permissions → select IG professional account linked to a Page.
4. **Connect Facebook Page** (if requesting Page publish) — same flow for Facebook.
5. **Publish Instagram image** — Create Post (or `/v1` playground): public **HTTPS** JPEG URL + caption → success with external media id / permalink → show post on Instagram.
6. **Publish Facebook Page** — text and/or photo → success → show Page post.
7. **Disconnect** — disconnect clears tokens; reconnect requires OAuth again.
8. **Privacy / data deletion** — open `/privacy`, `/terms`, `/data-deletion`; mention Meta Apps and Websites deletion hits `/api/meta/data-deletion`.

Do **not** speed past permission dialogs; Meta reviewers must see each permission justification match the product.

## Reviewer instructions (paste into App Review notes)

Provide Meta with:

1. **Test PostLayer account** (email + password) that can access the demo workspace.
2. **Test Facebook user** that:
   - Manages a Facebook Page
   - Has an Instagram **Business or Creator** account linked to that Page
   - Is a role user on the Meta app **or** Advanced Access is already granted for the permissions under review
3. **Production HTTPS base URL** (e.g. `https://your-domain`)
4. Exact steps:

```
1. Sign in at {APP_URL}/login with the provided PostLayer credentials.
2. Open Dashboard → Connected Accounts.
3. Click Connect for Instagram (and/or Facebook).
4. Complete Facebook Login; grant the permissions shown.
5. Select the Page / Instagram professional account when prompted.
6. Open Create Post. Paste a publicly reachable HTTPS image URL (JPEG) and a caption.
7. Publish. Confirm success in-product (external id / permalink) and on the network.
8. Optional: Dashboard → Playground or API key → POST /api/v1/posts with the same account id.
9. Disconnect the account from Connected Accounts to show token revocation UX.
```

5. State clearly: PostLayer only publishes content the connected business submits; tokens are encrypted at rest; Meta deauthorize and data-deletion callbacks clear stored tokens.

## Testing instructions (engineering)

### Automated (no Meta credentials)

```bash
npm test
npm run typecheck
npm run build
```

Covers encryption, hashing, SSRF URL guards, signed_request, webhook signatures, adapter mocks.

### Manual live path (credentials required)

1. Apply migrations `001`–`004`.
2. Configure Meta app + env vars on the HTTPS deploy.
3. Create a workspace user; connect IG + FB; publish with a **public** image URL Meta can fetch.
4. Hit deauthorize/data-deletion with Meta’s test tools or Apps and Websites flow; confirm status page.
5. Create an API key; `POST /api/v1/posts` with `Idempotency-Key`; confirm workspace isolation (other workspace ids → 404).
6. Schedule a post; run `npm run worker:scheduler` or cron `POST /api/internal/jobs/process` with `SCHEDULER_SECRET`.

## Reviewer-accessible demonstration environment

See [DEPLOYMENT.md](./DEPLOYMENT.md) → **Reviewer demonstration environment**. Summary:

| Item | Requirement |
| --- | --- |
| Hosting | Stable HTTPS URL (Vercel production or staging with Live Meta app redirects) |
| Database | Supabase project with migrations applied |
| Meta app | Redirects + callbacks pointed at that URL; permissions in review |
| Test users | One PostLayer login + one Facebook user with Page + linked IG professional |
| Media | At least one public HTTPS JPEG URL (CDN or S3 public object) — do not invent fake publish results |
| Scheduler (optional) | `SCHEDULER_SECRET` + cron/worker if demonstrating scheduling |

**Do not** ship fabricated analytics, fake external post ids, or placeholder “success” when Graph fails.

## App Review readiness status

| Item | Status |
| --- | --- |
| Permission list matches code | Ready (see scopes above) |
| Privacy / terms / data-deletion pages | Ready in repo; must be live on production domain |
| Deauthorize + data-deletion handlers | Implemented + signed_request verified |
| Security helpers + tests | Implemented (Phase 4) |
| Deployment + cron docs | See `DEPLOYMENT.md` |
| Live OAuth connect | **Blocked** — needs Meta credentials + HTTPS domain |
| Live IG/FB publish | **Blocked** — needs credentials + public media URL |
| Screencast | **Blocked** — record after live verify |
| Business / Tech Provider verification | **External** — Meta dashboard / legal entity |
| Advanced Access | **External** — after verification + screencast |

## Remaining external blockers

1. Production domain + Vercel (or equivalent) HTTPS deploy
2. Meta app credentials (`META_APP_ID` / `META_APP_SECRET`) and Live-mode redirects
3. `TOKEN_ENCRYPTION_KEY` + Supabase service role on the deploy
4. Public media hosting Meta can fetch (S3 public base or CDN); SigV4 upload may still be unfinished — reviewers can paste a public JPEG URL
5. Business / Tech Provider verification in Meta
6. Screencast + reviewer test accounts
7. Advanced Access approval for non-role users
