-- PostLayer Phase 6 — beta waitlist emails for SEO / early access capture.
-- Apply after 001–005. Service role inserts from POST /api/waitlist.

create table if not exists public.beta_waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  email_normalized text not null,
  company text,
  use_case text,
  source text not null default 'waitlist',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint beta_waitlist_email_normalized_unique unique (email_normalized)
);

create index if not exists beta_waitlist_created_at_idx
  on public.beta_waitlist (created_at desc);

create index if not exists beta_waitlist_source_idx
  on public.beta_waitlist (source);

alter table public.beta_waitlist enable row level security;

-- No public/anon policies: inserts go through service role in /api/waitlist.
-- Authenticated users cannot read others' emails via PostgREST.

comment on table public.beta_waitlist is
  'Beta / early-access waitlist. Not a grant of Meta App Review or public Graph publishing.';
