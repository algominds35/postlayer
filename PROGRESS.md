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
- Migration `002_phase2_meta.sql` (oauth_states, meta_connect_sessions, data_deletion_requests, write RLS)
- Unit tests: encryption, signed_request, adapters (mocked fetch), S3 stub, registry
- `.env.example` updated (Meta + storage + encryption key **names** only)

## Outstanding (later phases)

- Phase 3: Versioned REST `/v1`, OpenAPI, scheduling workers, playground + request logs live
- Phase 4: Complete Meta App Review packet after live verification, security hardening, production deploy
- Phase 5: More networks, Stripe billing, MCP implementation, SDKs, free tools
- Finish S3 SigV4 presigned PUT when AWS SDK/signer is added

## External dependencies

- Supabase project (URL, anon key, service role, migrations 001 + 002 applied)
- Production domain + hosting (e.g. Vercel)
- Meta developer app (App ID/secret, OAuth + deauth + data-deletion URLs)
- `TOKEN_ENCRYPTION_KEY`
- S3-compatible storage for public media URLs
- Stripe (Phase 5)

## Untested / blocked without credentials

- Real email/password signup & session cookies against Supabase
- Workspace auto-create trigger on `auth.users`
- API key insert/list/revoke against live Postgres + RLS
- **Live Meta OAuth connect / account selection / reconnect**
- **Live Instagram image publish and Facebook Page publish**
- Live S3 upload (presign not implemented; never faked)
- Meta App Review submission
