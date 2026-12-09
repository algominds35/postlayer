import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { getPlanById } from "@/config/pricing";
import { encryptSecret, isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";
import { writeAuditEvent } from "@/lib/security/audit";
import { assertSafeWebhookUrl } from "@/lib/security/safe-url";
import { WEBHOOK_EVENTS } from "@/lib/webhooks/dispatch";
import { generateWebhookSecret } from "@/lib/webhooks/secrets";

const createSchema = z.object({
  url: z.string().url(),
  events: z.array(z.string()).min(1).max(20),
  description: z.string().max(200).optional(),
});

export async function GET() {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data, error } = await ctx.supabase
    .from("webhooks")
    .select(
      "id, url, events, active, description, secret_prefix, secret_last_four, created_at, revoked_at",
    )
    .eq("workspace_id", ctx.workspace.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    webhooks: data ?? [],
    supportedEvents: WEBHOOK_EVENTS,
  });
}

export async function POST(request: Request) {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const urlCheck = assertSafeWebhookUrl(parsed.data.url);
  if (!urlCheck.ok) {
    return NextResponse.json(
      { error: urlCheck.message, code: urlCheck.code },
      { status: 400 },
    );
  }

  if (!isTokenEncryptionConfigured()) {
    return NextResponse.json(
      {
        error:
          "TOKEN_ENCRYPTION_KEY is required to store webhook signing secrets.",
      },
      { status: 503 },
    );
  }

  const { count } = await ctx.supabase
    .from("webhooks")
    .select("id", { count: "exact", head: true })
    .eq("workspace_id", ctx.workspace.id)
    .is("revoked_at", null)
    .eq("active", true);

  const limit = getPlanById(ctx.workspace.plan_id).limits.webhooks;
  if ((count ?? 0) >= limit) {
    return NextResponse.json(
      { error: `Webhook limit (${limit}) reached for this plan.` },
      { status: 402 },
    );
  }

  const generated = generateWebhookSecret();
  const { data, error } = await ctx.supabase
    .from("webhooks")
    .insert({
      workspace_id: ctx.workspace.id,
      url: parsed.data.url,
      events: parsed.data.events,
      description: parsed.data.description ?? null,
      secret_hash: generated.hash,
      secret_prefix: generated.prefix,
      secret_last_four: generated.lastFour,
      secret_encrypted: encryptSecret(generated.secret),
      active: true,
    })
    .select(
      "id, url, events, active, description, secret_prefix, secret_last_four, created_at",
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await writeAuditEvent(ctx.supabase, {
    workspaceId: ctx.workspace.id,
    actorUserId: ctx.user.id,
    action: "webhook.create",
    resourceType: "webhook",
    resourceId: data?.id,
    details: { url: parsed.data.url, events: parsed.data.events },
  });

  return NextResponse.json({
    webhook: data,
    secret: generated.secret,
  });
}
