import { NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/lib/auth-context";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await ctx.supabase
    .from("webhooks")
    .update({
      active: false,
      revoked_at: new Date().toISOString(),
      secret_encrypted: null,
    })
    .eq("workspace_id", ctx.workspace.id)
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
