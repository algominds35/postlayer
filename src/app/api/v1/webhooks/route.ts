import { z } from "zod";
import { withApiHandler } from "@/lib/api/auth";
import { ApiHttpError } from "@/lib/api/errors";
import { assertWithinPlanLimits } from "@/lib/api/usage";
import { encryptSecret, isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";
import { writeAuditEvent } from "@/lib/security/audit";
import { assertSafeWebhookUrl } from "@/lib/security/safe-url";
import { WEBHOOK_EVENTS } from "@/lib/webhooks/events";
import { generateWebhookSecret } from "@/lib/webhooks/secrets";

const createSchema = z.object({
  url: z.string().url(),
  events: z.array(z.string()).min(1).max(20),
  description: z.string().max(200).optional(),
});

export async function GET(request: Request) {
  return withApiHandler(request, async (ctx) => {
    const { data, error } = await ctx.admin
      .from("webhooks")
      .select(
        "id, url, events, active, description, secret_prefix, secret_last_four, created_at, revoked_at",
      )
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: false });

    if (error) {
      return {
        status: 500,
        body: {
          success: false,
          error: { code: "list_failed", message: error.message },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        webhooks: data ?? [],
        supportedEvents: WEBHOOK_EVENTS,
      },
    };
  });
}

export async function POST(request: Request) {
  return withApiHandler(request, async (ctx, rawBody) => {
    const parsed = createSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new ApiHttpError(400, "invalid_body", "Invalid webhook payload", {
        issues: parsed.error.issues,
      });
    }

    const urlCheck = assertSafeWebhookUrl(parsed.data.url);
    if (!urlCheck.ok) {
      throw new ApiHttpError(400, urlCheck.code, urlCheck.message);
    }

    const { count } = await ctx.admin
      .from("webhooks")
      .select("id", { count: "exact", head: true })
      .eq("workspace_id", ctx.workspace.id)
      .is("revoked_at", null)
      .eq("active", true);

    const planCheck = await assertWithinPlanLimits(
      ctx.admin,
      ctx.workspace.id,
      ctx.workspace.plan_id,
      "webhook",
      { count: count ?? 0 },
    );
    if (!planCheck.ok) {
      throw new ApiHttpError(402, planCheck.code, planCheck.message);
    }

    if (!isTokenEncryptionConfigured()) {
      throw new ApiHttpError(
        503,
        "encryption_not_configured",
        "TOKEN_ENCRYPTION_KEY is required to store webhook signing secrets.",
      );
    }

    const generated = generateWebhookSecret();
    const { data, error } = await ctx.admin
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

    if (error || !data) {
      throw new ApiHttpError(
        500,
        "webhook_create_failed",
        error?.message || "Could not create webhook",
      );
    }

    await writeAuditEvent(ctx.admin, {
      workspaceId: ctx.workspace.id,
      action: "webhook.create",
      resourceType: "webhook",
      resourceId: data.id,
      details: {
        source: "api",
        apiKeyId: ctx.apiKey.id,
        url: parsed.data.url,
        events: parsed.data.events,
      },
    });

    return {
      status: 201,
      body: {
        success: true,
        webhook: data,
        secret: generated.secret,
        note: "Store the secret now — it is shown only once.",
      },
    };
  });
}
