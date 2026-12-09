import { z } from "zod";
import { withApiHandler } from "@/lib/api/auth";
import { ApiHttpError } from "@/lib/api/errors";
import {
  assertWithinPlanLimits,
  getUsage,
  incrementUsage,
} from "@/lib/api/usage";
import { createAndPublish } from "@/lib/publishing/publish-post";
import { writeAuditEvent } from "@/lib/security/audit";
import { assertSafeMediaUrls } from "@/lib/security/safe-url";
import { trackConversion } from "@/lib/analytics/conversion";

const createSchema = z.object({
  socialAccountIds: z.array(z.string().uuid()).min(1).max(20),
  text: z.string().max(5000).optional(),
  mediaUrls: z.array(z.string().url()).max(10).optional(),
  scheduledAt: z.string().datetime({ offset: true }).optional(),
});

function mapPublishError(err: unknown): never {
  const e = err as { code?: string; status?: number; message?: string };
  throw new ApiHttpError(
    e.status ?? 500,
    e.code ?? "publish_failed",
    e.message ?? "Publish failed",
  );
}

export async function GET(request: Request) {
  return withApiHandler(request, async (ctx) => {
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const limit = Math.min(
      100,
      Math.max(1, Number(url.searchParams.get("limit") ?? 25) || 25),
    );

    let query = ctx.admin
      .from("posts")
      .select(
        "id, status, body, media_urls, scheduled_at, published_at, error_message, source, created_at, updated_at, post_targets(id, social_account_id, external_post_id, permalink, status, error_message, published_at)",
      )
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error } = await query;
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
        posts: (data ?? []).map((p) => ({
          id: p.id,
          status: p.status,
          body: p.body,
          mediaUrls: p.media_urls,
          scheduledAt: p.scheduled_at,
          publishedAt: p.published_at,
          errorMessage: p.error_message,
          source: p.source,
          createdAt: p.created_at,
          updatedAt: p.updated_at,
          targets: p.post_targets,
        })),
      },
    };
  });
}

export async function POST(request: Request) {
  return withApiHandler(request, async (ctx, rawBody) => {
    const parsed = createSchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new ApiHttpError(400, "invalid_body", "Invalid publish payload", {
        issues: parsed.error.issues,
      });
    }

    const mediaCheck = assertSafeMediaUrls(parsed.data.mediaUrls);
    if (!mediaCheck.ok) {
      throw new ApiHttpError(400, mediaCheck.code, mediaCheck.message);
    }

    if (parsed.data.scheduledAt) {
      const when = new Date(parsed.data.scheduledAt).getTime();
      if (Number.isNaN(when) || when <= Date.now()) {
        throw new ApiHttpError(
          400,
          "invalid_scheduled_at",
          "scheduledAt must be a future ISO-8601 timestamp.",
        );
      }

      const { count } = await ctx.admin
        .from("posts")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", ctx.workspace.id)
        .eq("status", "scheduled");

      const scheduledCheck = await assertWithinPlanLimits(
        ctx.admin,
        ctx.workspace.id,
        ctx.workspace.plan_id,
        "scheduled_post",
        { count: count ?? 0 },
      );
      if (!scheduledCheck.ok) {
        throw new ApiHttpError(
          402,
          scheduledCheck.code,
          scheduledCheck.message,
        );
      }
    }

    const beforeUsage = await getUsage(ctx.admin, ctx.workspace.id);
    const planCheck = await assertWithinPlanLimits(
      ctx.admin,
      ctx.workspace.id,
      ctx.workspace.plan_id,
      "post",
    );
    if (!planCheck.ok) {
      throw new ApiHttpError(402, planCheck.code, planCheck.message);
    }

    let outcome;
    try {
      outcome = await createAndPublish(ctx.admin, {
        workspaceId: ctx.workspace.id,
        source: "api",
        text: parsed.data.text,
        mediaUrls: parsed.data.mediaUrls,
        accountIds: parsed.data.socialAccountIds,
        scheduledAt: parsed.data.scheduledAt,
        idempotencyKey: ctx.idempotencyKey,
      });
    } catch (err) {
      mapPublishError(err);
    }

    if (outcome.duplicateOf && outcome.targets.length === 0) {
      return {
        status: 409,
        body: {
          success: false,
          error: {
            code: "duplicate_post",
            message:
              "An identical post was already created in the last 24 hours.",
            details: { postId: outcome.duplicateOf, status: outcome.status },
          },
        },
      };
    }

    await incrementUsage(ctx.admin, ctx.workspace.id, { postsCreated: 1 });
    if (beforeUsage.postsCreated === 0) {
      trackConversion({
        name: "first_publish",
        workspaceId: ctx.workspace.id,
        planId: ctx.workspace.plan_id,
        postId: outcome.postId,
      });
    }

    await writeAuditEvent(ctx.admin, {
      workspaceId: ctx.workspace.id,
      action: parsed.data.scheduledAt ? "publish.schedule" : "publish.create",
      resourceType: "post",
      resourceId: outcome.postId,
      details: {
        source: "api",
        apiKeyId: ctx.apiKey.id,
        accountCount: parsed.data.socialAccountIds.length,
        status: outcome.status,
      },
    });

    const statusCode =
      outcome.status === "failed"
        ? 502
        : outcome.status === "scheduled"
          ? 202
          : 200;

    return {
      status: statusCode,
      body: {
        success: outcome.status !== "failed",
        postId: outcome.postId,
        status: outcome.status,
        scheduledAt: outcome.scheduledAt ?? null,
        targets: outcome.targets,
        ...(outcome.status === "failed"
          ? {
              error: {
                code: "publish_failed",
                message:
                  outcome.targets
                    .map((t) => t.errorMessage)
                    .filter(Boolean)
                    .join("; ") || "Publish failed on all targets",
              },
            }
          : {}),
      },
    };
  });
}
