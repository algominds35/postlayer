import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { getUserWorkspace } from "@/lib/workspace";

export async function requireWorkspaceContext() {
  await connection();

  if (!getSupabaseEnv().isConfigured) {
    return { ok: false as const, reason: "not_configured" as const };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false as const, reason: "unauthenticated" as const };
  }

  const ctx = await getUserWorkspace(supabase, user.id);
  if (!ctx) {
    return {
      ok: false as const,
      reason: "no_workspace" as const,
      user,
      supabase,
    };
  }

  return {
    ok: true as const,
    user,
    supabase,
    workspace: ctx.workspace,
    membership: ctx.membership,
  };
}
