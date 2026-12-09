import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/lib/auth-context";

const patchSchema = z.object({
  workspaceId: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
});

export async function PATCH(request: Request) {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json(
      { error: ctx.reason === "not_configured" ? "Supabase not configured" : "Unauthorized" },
      { status: 401 },
    );
  }

  if (!["owner", "admin"].includes(ctx.membership.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = patchSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (body.data.workspaceId !== ctx.workspace.id) {
    return NextResponse.json({ error: "Workspace mismatch" }, { status: 403 });
  }

  const { data, error } = await ctx.supabase
    .from("workspaces")
    .update({ name: body.data.name })
    .eq("id", ctx.workspace.id)
    .select("id, name, slug, plan_id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ workspace: data });
}
