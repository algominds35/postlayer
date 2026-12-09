import { NextResponse } from "next/server";
import { z } from "zod";
import { generateApiKey } from "@/lib/api-keys";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { writeAuditEvent } from "@/lib/security/audit";
import { trackConversion } from "@/lib/analytics/conversion";

const createSchema = z.object({
  name: z.string().trim().min(1).max(80),
});

export async function GET() {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await ctx.supabase
    .from("api_keys")
    .select(
      "id, name, key_prefix, key_last_four, created_at, last_used_at, revoked_at",
    )
    .eq("workspace_id", ctx.workspace.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ keys: data });
}

export async function POST(request: Request) {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json(
      {
        error:
          ctx.reason === "not_configured"
            ? "Supabase not configured"
            : "Unauthorized",
      },
      { status: 401 },
    );
  }

  const body = createSchema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const generated = generateApiKey();

  const { data, error } = await ctx.supabase
    .from("api_keys")
    .insert({
      workspace_id: ctx.workspace.id,
      name: body.data.name,
      key_prefix: generated.prefix,
      key_last_four: generated.lastFour,
      key_hash: generated.hash,
      created_by: ctx.user.id,
    })
    .select(
      "id, name, key_prefix, key_last_four, created_at, last_used_at, revoked_at",
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await writeAuditEvent(ctx.supabase, {
    workspaceId: ctx.workspace.id,
    actorUserId: ctx.user.id,
    action: "api_key.create",
    resourceType: "api_key",
    resourceId: data?.id,
    details: { name: body.data.name, prefix: generated.prefix },
  });

  trackConversion({
    name: "api_key_created",
    workspaceId: ctx.workspace.id,
    planId: ctx.workspace.plan_id,
  });

  return NextResponse.json({
    key: generated.key,
    record: data,
  });
}
