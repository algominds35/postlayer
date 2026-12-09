import type { SupabaseClient } from "@supabase/supabase-js";
import type { PlanId } from "@/config/pricing";

export type Workspace = {
  id: string;
  name: string;
  slug: string;
  plan_id: PlanId;
  created_at: string;
  updated_at: string;
};

export type Membership = {
  id: string;
  workspace_id: string;
  user_id: string;
  role: "owner" | "admin" | "member";
  created_at: string;
};

export async function getUserWorkspace(supabase: SupabaseClient, userId: string) {
  const { data: membership, error } = await supabase
    .from("workspace_members")
    .select("id, workspace_id, user_id, role, created_at, workspaces(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  if (!membership) return null;

  const workspace = Array.isArray(membership.workspaces)
    ? membership.workspaces[0]
    : membership.workspaces;

  return {
    membership: {
      id: membership.id,
      workspace_id: membership.workspace_id,
      user_id: membership.user_id,
      role: membership.role,
      created_at: membership.created_at,
    } as Membership,
    workspace: workspace as Workspace,
  };
}

export function slugifyWorkspaceName(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "workspace";
}
