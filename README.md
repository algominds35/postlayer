# PostLayer

**One API. Every social network.**

Premium developer-first social media infrastructure. Connect, publish, schedule, and manage social accounts through a unified API for developers, SaaS companies, and AI agents.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- Supabase Auth + PostgreSQL
- Modular `src/adapters/social` reserved for future providers (Meta first)

## Phase 1 status

Marketing site, brand theme (light/dark), email/password auth wiring, database migrations, dashboard shell, and functional Overview / Settings / API Keys (hashed secrets). Connected accounts and publishing are **not** simulated.

See [PROGRESS.md](./PROGRESS.md) for done / outstanding / external dependencies.

## Local setup

1. Copy env template:

```bash
cp .env.example .env.local
```

2. Create a Supabase project and set:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (optional for Phase 1 user-session API key flows via RLS)
- `NEXT_PUBLIC_APP_URL` (e.g. `http://localhost:3000`)

3. Apply the SQL migration in the Supabase SQL editor (or CLI):

- [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql)

4. In Supabase Auth settings, configure:

- Site URL: `http://localhost:3000`
- Redirect: `http://localhost:3000/api/auth/callback`

   For local password-only testing you may disable “Confirm email”.

5. Install and run:

```bash
npm install
npm run dev
```

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |

## Untested without credentials

Auth signup/login, workspace bootstrap trigger, API key CRUD against Postgres, and any Meta OAuth/publish paths require a live Supabase (and later Meta) project.
