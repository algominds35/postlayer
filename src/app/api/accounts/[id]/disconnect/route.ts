import { NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { writeAuditEvent } from "@/lib/security/audit";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const { data, error } = await ctx.supabase
    .from("social_accounts")
    .update({
      status: "disconnected",
      access_token_encrypted: null,
      refresh_token_encrypted: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("workspace_id", ctx.workspace.id)
    .select("id, provider, display_name, status")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  await writeAuditEvent(ctx.supabase, {
    workspaceId: ctx.workspace.id,
    actorUserId: ctx.user.id,
    action: "account.disconnect",
    resourceType: "social_account",
    resourceId: data.id,
    details: { provider: data.provider },
  });

  return NextResponse.json({ ok: true, account: data });
}
