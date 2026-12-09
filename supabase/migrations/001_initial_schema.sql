-- PostLayer Phase 1 schema
-- Workspaces, memberships, profiles, and stubs for accounts/posts/keys (Phases 2–3).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Workspaces
-- ---------------------------------------------------------------------------
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  plan_id text not null default 'free'
    check (plan_id in ('free', 'developer', 'growth', 'business', 'scale', 'enterprise')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'owner'
    check (role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create index if not exists workspace_members_user_id_idx
  on public.workspace_members (user_id);

-- ---------------------------------------------------------------------------
-- API keys (hashed at rest)
-- ---------------------------------------------------------------------------
create table if not exists public.api_keys (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  name text not null,
  key_prefix text not null,
  key_last_four text not null,
  key_hash text not null unique,
  created_by uuid references auth.users (id) on delete set null,
  last_used_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists api_keys_workspace_id_idx
  on public.api_keys (workspace_id);

-- ---------------------------------------------------------------------------
-- Connected accounts (Phase 2 — schema only)
-- ---------------------------------------------------------------------------
create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  provider text not null,
  external_account_id text not null,
  display_name text not null,
  avatar_url text,
  access_token_encrypted text,
  refresh_token_encrypted text,
  token_expires_at timestamptz,
  scopes text[] default '{}',
  metadata jsonb not null default '{}'::jsonb,
  status text not null default 'disconnected'
    check (status in ('connected', 'disconnected', 'error', 'pending')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, provider, external_account_id)
);

-- ---------------------------------------------------------------------------
-- Posts / scheduling (Phase 2–3 — schema only)
-- ---------------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  created_by uuid references auth.users (id) on delete set null,
  status text not null default 'draft'
    check (status in ('draft', 'scheduled', 'publishing', 'published', 'failed', 'canceled')),
  body text,
  media_urls text[] not null default '{}',
  scheduled_at timestamptz,
  published_at timestamptz,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.post_targets (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  social_account_id uuid not null references public.social_accounts (id) on delete cascade,
  external_post_id text,
  permalink text,
  status text not null default 'pending'
    check (status in ('pending', 'publishing', 'published', 'failed')),
  error_message text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (post_id, social_account_id)
);

-- ---------------------------------------------------------------------------
-- Media library stub (Phase 2+ / S3)
-- ---------------------------------------------------------------------------
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  created_by uuid references auth.users (id) on delete set null,
  storage_key text not null,
  filename text not null,
  content_type text,
  byte_size bigint,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Webhooks / API request logs stubs (Phase 3)
-- ---------------------------------------------------------------------------
create table if not exists public.webhooks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  url text not null,
  secret_hash text,
  events text[] not null default '{}',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table if not exists public.api_request_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  api_key_id uuid references public.api_keys (id) on delete set null,
  method text not null,
  path text not null,
  status_code int not null,
  duration_ms int,
  created_at timestamptz not null default now()
);

create index if not exists api_request_logs_workspace_created_idx
  on public.api_request_logs (workspace_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Auto-create profile + default workspace on signup
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  ws_id uuid;
  base_slug text;
  final_slug text;
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );

  base_slug := coalesce(
    nullif(regexp_replace(lower(coalesce(new.raw_user_meta_data->>'workspace_name', split_part(new.email, '@', 1))), '[^a-z0-9]+', '-', 'g'), ''),
    'workspace'
  );
  final_slug := trim(both '-' from base_slug) || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);

  insert into public.workspaces (name, slug, plan_id)
  values (
    coalesce(new.raw_user_meta_data->>'workspace_name', 'My workspace'),
    final_slug,
    coalesce(new.raw_user_meta_data->>'plan_id', 'free')
  )
  returning id into ws_id;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (ws_id, new.id, 'owner');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- updated_at helper
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists workspaces_set_updated_at on public.workspaces;
create trigger workspaces_set_updated_at
  before update on public.workspaces
  for each row execute function public.set_updated_at();

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists social_accounts_set_updated_at on public.social_accounts;
create trigger social_accounts_set_updated_at
  before update on public.social_accounts
  for each row execute function public.set_updated_at();

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.api_keys enable row level security;
alter table public.social_accounts enable row level security;
alter table public.posts enable row level security;
alter table public.post_targets enable row level security;
alter table public.media_assets enable row level security;
alter table public.webhooks enable row level security;
alter table public.api_request_logs enable row level security;

create or replace function public.is_workspace_member(ws uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.workspace_members m
    where m.workspace_id = ws and m.user_id = auth.uid()
  );
$$;

-- Profiles
create policy "Users can view own profile"
  on public.profiles for select
  using (id = auth.uid());

create policy "Users can update own profile"
  on public.profiles for update
  using (id = auth.uid());

-- Workspaces
create policy "Members can view workspace"
  on public.workspaces for select
  using (public.is_workspace_member(id));

create policy "Owners/admins can update workspace"
  on public.workspaces for update
  using (
    exists (
      select 1 from public.workspace_members m
      where m.workspace_id = id
        and m.user_id = auth.uid()
        and m.role in ('owner', 'admin')
    )
  );

-- Memberships
create policy "Members can list memberships"
  on public.workspace_members for select
  using (public.is_workspace_member(workspace_id));

-- API keys
create policy "Members can list api keys"
  on public.api_keys for select
  using (public.is_workspace_member(workspace_id));

create policy "Members can create api keys"
  on public.api_keys for insert
  with check (public.is_workspace_member(workspace_id));

create policy "Members can revoke api keys"
  on public.api_keys for update
  using (public.is_workspace_member(workspace_id));

-- Future tables: members can read their workspace rows
create policy "Members can view social accounts"
  on public.social_accounts for select
  using (public.is_workspace_member(workspace_id));

create policy "Members can view posts"
  on public.posts for select
  using (public.is_workspace_member(workspace_id));

create policy "Members can view post targets"
  on public.post_targets for select
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and public.is_workspace_member(p.workspace_id)
    )
  );

create policy "Members can view media"
  on public.media_assets for select
  using (public.is_workspace_member(workspace_id));

create policy "Members can view webhooks"
  on public.webhooks for select
  using (public.is_workspace_member(workspace_id));

create policy "Members can view request logs"
  on public.api_request_logs for select
  using (public.is_workspace_member(workspace_id));
