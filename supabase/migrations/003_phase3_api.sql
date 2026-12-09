-- PostLayer Phase 3 — versioned REST API, scheduling, idempotency, usage, webhooks

-- ---------------------------------------------------------------------------
-- Posts: idempotency + duplicate-content fingerprint
-- ---------------------------------------------------------------------------
alter table public.posts
  add column if not exists idempotency_key text,
  add column if not exists content_fingerprint text,
  add column if not exists source text not null default 'dashboard'
    check (source in ('dashboard', 'api', 'worker'));

create unique index if not exists posts_workspace_idempotency_uidx
  on public.posts (workspace_id, idempotency_key)
  where idempotency_key is not null;

create index if not exists posts_workspace_fingerprint_idx
  on public.posts (workspace_id, content_fingerprint, created_at desc)
  where content_fingerprint is not null;

create index if not exists posts_workspace_status_idx
  on public.posts (workspace_id, status, created_at desc);

create index if not exists posts_scheduled_at_idx
  on public.posts (scheduled_at)
  where status = 'scheduled';

-- ---------------------------------------------------------------------------
-- Idempotency key store (API responses replay)
-- ---------------------------------------------------------------------------
create table if not exists public.idempotency_keys (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  api_key_id uuid references public.api_keys (id) on delete set null,
  idempotency_key text not null,
  request_path text not null,
  request_hash text not null,
  response_status int not null,
  response_body jsonb not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  unique (workspace_id, idempotency_key)
);

create index if not exists idempotency_keys_expires_idx
  on public.idempotency_keys (expires_at);

alter table public.idempotency_keys enable row level security;

create policy "Members can view idempotency keys"
  on public.idempotency_keys for select
  using (public.is_workspace_member(workspace_id));

-- ---------------------------------------------------------------------------
-- Durable job queue (survives restarts)
-- ---------------------------------------------------------------------------
create table if not exists public.job_queue (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  post_id uuid not null references public.posts (id) on delete cascade,
  job_type text not null default 'publish_post'
    check (job_type in ('publish_post', 'deliver_webhook')),
  run_at timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'completed', 'failed', 'canceled')),
  attempts int not null default 0,
  max_attempts int not null default 5,
  locked_at timestamptz,
  locked_by text,
  last_error text,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists job_queue_claim_idx
  on public.job_queue (status, run_at)
  where status = 'pending';

create index if not exists job_queue_post_idx
  on public.job_queue (post_id);

create index if not exists job_queue_workspace_idx
  on public.job_queue (workspace_id, status);

drop trigger if exists job_queue_set_updated_at on public.job_queue;
create trigger job_queue_set_updated_at
  before update on public.job_queue
  for each row execute function public.set_updated_at();

alter table public.job_queue enable row level security;

create policy "Members can view jobs"
  on public.job_queue for select
  using (public.is_workspace_member(workspace_id));

create policy "Members can insert jobs"
  on public.job_queue for insert
  with check (public.is_workspace_member(workspace_id));

create policy "Members can update jobs"
  on public.job_queue for update
  using (public.is_workspace_member(workspace_id));

-- Atomically claim due jobs (service role / worker)
create or replace function public.claim_due_jobs(
  p_worker_id text,
  p_limit int default 10,
  p_lock_seconds int default 120
)
returns setof public.job_queue
language plpgsql
security definer
set search_path = public
as $$
begin
  return query
  with candidates as (
    select j.id
    from public.job_queue j
    where j.status = 'pending'
      and j.run_at <= now()
    order by j.run_at asc
    for update skip locked
    limit greatest(p_limit, 1)
  ),
  updated as (
    update public.job_queue j
    set
      status = 'processing',
      locked_at = now(),
      locked_by = p_worker_id,
      attempts = j.attempts + 1,
      updated_at = now()
    from candidates c
    where j.id = c.id
    returning j.*
  )
  select * from updated;
end;
$$;

-- Requeue stale processing locks
create or replace function public.requeue_stale_jobs(p_lock_seconds int default 300)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  n int;
begin
  update public.job_queue
  set
    status = case when attempts >= max_attempts then 'failed' else 'pending' end,
    locked_at = null,
    locked_by = null,
    last_error = coalesce(last_error, 'lock_expired'),
    updated_at = now()
  where status = 'processing'
    and locked_at is not null
    and locked_at < now() - make_interval(secs => p_lock_seconds);
  get diagnostics n = row_count;
  return n;
end;
$$;

-- ---------------------------------------------------------------------------
-- Rate limit buckets (DB-backed; survives restarts)
-- ---------------------------------------------------------------------------
create table if not exists public.rate_limit_buckets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  api_key_id uuid references public.api_keys (id) on delete cascade,
  bucket_key text not null,
  window_start timestamptz not null,
  window_seconds int not null,
  request_count int not null default 0,
  unique (workspace_id, bucket_key, window_start)
);

create index if not exists rate_limit_buckets_lookup_idx
  on public.rate_limit_buckets (workspace_id, bucket_key, window_start);

alter table public.rate_limit_buckets enable row level security;

-- ---------------------------------------------------------------------------
-- Monthly usage counters
-- ---------------------------------------------------------------------------
create table if not exists public.usage_counters (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  period_yyyy_mm text not null,
  api_requests int not null default 0,
  posts_created int not null default 0,
  media_bytes bigint not null default 0,
  updated_at timestamptz not null default now(),
  unique (workspace_id, period_yyyy_mm)
);

alter table public.usage_counters enable row level security;

create policy "Members can view usage"
  on public.usage_counters for select
  using (public.is_workspace_member(workspace_id));

create or replace function public.increment_usage(
  p_workspace_id uuid,
  p_api_requests int default 0,
  p_posts_created int default 0,
  p_media_bytes bigint default 0
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  period text := to_char(timezone('utc', now()), 'YYYY-MM');
begin
  insert into public.usage_counters (
    workspace_id, period_yyyy_mm, api_requests, posts_created, media_bytes
  )
  values (
    p_workspace_id, period, p_api_requests, p_posts_created, p_media_bytes
  )
  on conflict (workspace_id, period_yyyy_mm)
  do update set
    api_requests = public.usage_counters.api_requests + excluded.api_requests,
    posts_created = public.usage_counters.posts_created + excluded.posts_created,
    media_bytes = public.usage_counters.media_bytes + excluded.media_bytes,
    updated_at = now();
end;
$$;

-- ---------------------------------------------------------------------------
-- Webhooks: secret hash + deliveries
-- ---------------------------------------------------------------------------
alter table public.webhooks
  add column if not exists secret_prefix text,
  add column if not exists secret_last_four text,
  add column if not exists secret_encrypted text,
  add column if not exists description text;

create policy "Members can insert webhooks"
  on public.webhooks for insert
  with check (public.is_workspace_member(workspace_id));

create policy "Members can update webhooks"
  on public.webhooks for update
  using (public.is_workspace_member(workspace_id));

create policy "Members can delete webhooks"
  on public.webhooks for delete
  using (public.is_workspace_member(workspace_id));

create table if not exists public.webhook_deliveries (
  id uuid primary key default gen_random_uuid(),
  webhook_id uuid not null references public.webhooks (id) on delete cascade,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  event_type text not null,
  payload jsonb not null,
  status_code int,
  success boolean not null default false,
  error_message text,
  attempt int not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists webhook_deliveries_webhook_idx
  on public.webhook_deliveries (webhook_id, created_at desc);

alter table public.webhook_deliveries enable row level security;

create policy "Members can view webhook deliveries"
  on public.webhook_deliveries for select
  using (public.is_workspace_member(workspace_id));

create policy "Members can insert webhook deliveries"
  on public.webhook_deliveries for insert
  with check (public.is_workspace_member(workspace_id));

-- ---------------------------------------------------------------------------
-- API request logs: enrich + write policy via service role (no client insert)
-- ---------------------------------------------------------------------------
alter table public.api_request_logs
  add column if not exists error_code text,
  add column if not exists ip_hash text,
  add column if not exists user_agent text;

-- ---------------------------------------------------------------------------
-- Enrich media_assets with public URL when known
-- ---------------------------------------------------------------------------
alter table public.media_assets
  add column if not exists public_url text,
  add column if not exists status text not null default 'pending'
    check (status in ('pending', 'ready', 'failed'));
