import { NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { writeAuditEvent } from "@/lib/security/audit";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await ctx.supabase
    .from("api_keys")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .eq("workspace_id", ctx.workspace.id)
    .is("revoked_at", null)
    .select(
      "id, name, key_prefix, key_last_four, created_at, last_used_at, revoked_at",
    )
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: "Key not found" }, { status: 404 });
  }

  await writeAuditEvent(ctx.supabase, {
    workspaceId: ctx.workspace.id,
    actorUserId: ctx.user.id,
    action: "api_key.revoke",
    resourceType: "api_key",
    resourceId: data.id,
    details: { name: data.name, prefix: data.key_prefix },
  });

  return NextResponse.json({ record: data });
}
