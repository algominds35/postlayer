-- PostLayer Phase 5 — Stripe customers + subscriptions (billing foundation)

-- ---------------------------------------------------------------------------
-- Stripe customers (1:1 with workspace)
-- ---------------------------------------------------------------------------
create table if not exists public.stripe_customers (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null unique references public.workspaces (id) on delete cascade,
  stripe_customer_id text not null unique,
  billing_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists stripe_customers_stripe_id_idx
  on public.stripe_customers (stripe_customer_id);

alter table public.stripe_customers enable row level security;

create policy "Members can view stripe customer"
  on public.stripe_customers for select
  using (public.is_workspace_member(workspace_id));

-- ---------------------------------------------------------------------------
-- Stripe subscriptions
-- ---------------------------------------------------------------------------
create table if not exists public.stripe_subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  stripe_subscription_id text not null unique,
  stripe_customer_id text not null,
  stripe_price_id text,
  status text not null default 'incomplete'
    check (status in (
      'incomplete',
      'incomplete_expired',
      'trialing',
      'active',
      'past_due',
      'canceled',
      'unpaid',
      'paused'
    )),
  plan_id text not null default 'free'
    check (plan_id in ('free', 'developer', 'growth', 'business', 'scale', 'enterprise')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists stripe_subscriptions_workspace_idx
  on public.stripe_subscriptions (workspace_id, updated_at desc);

create index if not exists stripe_subscriptions_customer_idx
  on public.stripe_subscriptions (stripe_customer_id);

alter table public.stripe_subscriptions enable row level security;

create policy "Members can view stripe subscriptions"
  on public.stripe_subscriptions for select
  using (public.is_workspace_member(workspace_id));

-- Writes go through service role in webhook / checkout handlers.
