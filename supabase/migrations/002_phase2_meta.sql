-- PostLayer Phase 2 — Meta OAuth, account writes, media uploads, compliance callbacks

-- ---------------------------------------------------------------------------
-- Social accounts: track Meta app-scoped user for deauthorize / deletion
-- ---------------------------------------------------------------------------
alter table public.social_accounts
  add column if not exists meta_user_id text;

create index if not exists social_accounts_meta_user_id_idx
  on public.social_accounts (meta_user_id)
  where meta_user_id is not null;

-- Members can manage connected accounts in their workspace
create policy "Members can insert social accounts"
  on public.social_accounts for insert
  with check (public.is_workspace_member(workspace_id));

create policy "Members can update social accounts"
  on public.social_accounts for update
  using (public.is_workspace_member(workspace_id));

create policy "Members can delete social accounts"
  on public.social_accounts for delete
  using (public.is_workspace_member(workspace_id));

-- Posts write policies (composer)
create policy "Members can insert posts"
  on public.posts for insert
  with check (public.is_workspace_member(workspace_id));

create policy "Members can update posts"
  on public.posts for update
  using (public.is_workspace_member(workspace_id));

create policy "Members can insert post targets"
  on public.post_targets for insert
  with check (
    exists (
      select 1 from public.posts p
      where p.id = post_id and public.is_workspace_member(p.workspace_id)
    )
  );

create policy "Members can update post targets"
  on public.post_targets for update
  using (
    exists (
      select 1 from public.posts p
      where p.id = post_id and public.is_workspace_member(p.workspace_id)
    )
  );

-- Media assets write
create policy "Members can insert media"
  on public.media_assets for insert
  with check (public.is_workspace_member(workspace_id));

create policy "Members can delete media"
  on public.media_assets for delete
  using (public.is_workspace_member(workspace_id));

-- ---------------------------------------------------------------------------
-- OAuth CSRF state (hashed at rest)
-- ---------------------------------------------------------------------------
create table if not exists public.oauth_states (
  id uuid primary key default gen_random_uuid(),
  state_hash text not null unique,
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null,
  redirect_path text not null default '/dashboard/accounts',
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists oauth_states_expires_idx
  on public.oauth_states (expires_at);

alter table public.oauth_states enable row level security;

-- No direct client access; route handlers use service role / server client carefully.
-- Allow members to insert/select/update their own rows when using user session.
create policy "Users manage own oauth states"
  on public.oauth_states for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.is_workspace_member(workspace_id));

-- ---------------------------------------------------------------------------
-- Short-lived Meta connect sessions (account selection after OAuth)
-- ---------------------------------------------------------------------------
create table if not exists public.meta_connect_sessions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  provider text not null check (provider in ('meta_instagram', 'meta_facebook')),
  meta_user_id text not null,
  user_token_encrypted text not null,
  candidates jsonb not null default '[]'::jsonb,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists meta_connect_sessions_user_idx
  on public.meta_connect_sessions (user_id, expires_at);

alter table public.meta_connect_sessions enable row level security;

create policy "Users manage own meta connect sessions"
  on public.meta_connect_sessions for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.is_workspace_member(workspace_id));

-- ---------------------------------------------------------------------------
-- Meta data deletion request tracking
-- ---------------------------------------------------------------------------
create table if not exists public.data_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  confirmation_code text not null unique,
  meta_user_id text not null,
  status text not null default 'pending'
    check (status in ('pending', 'completed', 'failed')),
  status_detail text,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists data_deletion_requests_meta_user_idx
  on public.data_deletion_requests (meta_user_id);

alter table public.data_deletion_requests enable row level security;
-- Public status lookup is via confirmation_code through a server route (service role).
-- No anon policies intentionally.
