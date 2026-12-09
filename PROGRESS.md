# PostLayer Progress

Last updated: 2026-12-09 (Europe/Paris)

## Done (Phase 1)

- Next.js App Router scaffold (TypeScript, Tailwind, src/)
- Brand tokens (black/white/neutral + electric blue), Syne + IBM Plex fonts, light/dark via `next-themes`
- Marketing pages: Home, Pricing, Features, Platforms, Integrations, Docs shell, API reference shell, MCP, Tools, Blog, Changelog, About, Contact, Privacy, Terms, Data deletion, Login, Register
- SEO basics: metadata helpers, canonicals, `robots.ts`, `sitemap.ts`
- Pricing UI with configurable limits (Free → Enterprise)
- Supabase clients (browser/server/admin), `proxy.ts` session gate for `/dashboard`
- SQL migration: profiles, workspaces, memberships, api_keys (hashed), social_accounts/posts/media/webhooks/logs stubs + RLS
- Dashboard nav for all Phase 1 destinations
- Functional Overview, Settings (rename workspace), API Keys create/list/revoke with SHA-256 hashes
- Honest empty states for accounts/publishing/calendar/media/etc.
- `src/adapters/social` contracts reserved for Phase 2 providers
- `.env.example`, unit tests for pricing + API key helpers

## Outstanding (later phases)

- Phase 2: Meta OAuth, Instagram image publish, Facebook Page publish, encrypted token storage, S3 media upload
- Phase 3: Versioned REST `/v1`, OpenAPI, scheduling workers, playground + request logs live
- Phase 4: Meta App Review packet, security hardening, production deploy
- Phase 5: More networks, Stripe billing, MCP implementation, SDKs, free tools

## External dependencies

- Supabase project (URL, anon key, service role, migration applied)
- Production domain + hosting (e.g. Vercel)
- Meta developer app (Phase 2)
- S3-compatible storage (Phase 2+)
- Stripe (Phase 5)

## Untested / blocked without credentials

- Real email/password signup & session cookies against Supabase
- Workspace auto-create trigger on `auth.users`
- API key insert/list/revoke against live Postgres + RLS
- Meta connect/publish (intentionally not implemented)
