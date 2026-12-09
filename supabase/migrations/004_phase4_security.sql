-- PostLayer Phase 4 — security audit trail for App Review / ops

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references public.workspaces (id) on delete cascade,
  actor_user_id uuid references auth.users (id) on delete set null,
  action text not null,
  resource_type text,
  resource_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_events_workspace_created_idx
  on public.audit_events (workspace_id, created_at desc);

create index if not exists audit_events_action_idx
  on public.audit_events (action, created_at desc);

alter table public.audit_events enable row level security;

create policy "Members can view workspace audit events"
  on public.audit_events for select
  using (
    workspace_id is not null
    and public.is_workspace_member(workspace_id)
  );

-- Inserts are performed with the service role or authenticated member via API routes.
-- No broad insert policy for anon; dashboard/API handlers use member or admin clients.
