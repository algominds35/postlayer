import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { createAndPublish } from "@/lib/publishing/publish-post";
import { writeAuditEvent } from "@/lib/security/audit";
import { assertSafeMediaUrls } from "@/lib/security/safe-url";
import {
  assertWithinPlanLimits,
  getUsage,
  incrementUsage,
} from "@/lib/api/usage";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { trackConversion } from "@/lib/analytics/conversion";

const bodySchema = z.object({
  socialAccountId: z.string().uuid().optional(),
  socialAccountIds: z.array(z.string().uuid()).min(1).max(20).optional(),
  text: z.string().max(5000).optional(),
  mediaUrls: z.array(z.string().url()).max(10).optional(),
  scheduledAt: z.string().datetime({ offset: true }).optional(),
});

export async function POST(request: Request) {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json(
      {
        success: false,
        errorCode: ctx.reason,
        errorMessage:
          ctx.reason === "not_configured"
            ? "Supabase is not configured"
            : "Authentication required",
      },
      { status: 401 },
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        errorCode: "invalid_body",
        errorMessage: "Invalid publish payload",
      },
      { status: 400 },
    );
  }

  const mediaCheck = assertSafeMediaUrls(parsed.data.mediaUrls);
  if (!mediaCheck.ok) {
    return NextResponse.json(
      {
        success: false,
        errorCode: mediaCheck.code,
        errorMessage: mediaCheck.message,
      },
      { status: 400 },
    );
  }

  const accountIds =
    parsed.data.socialAccountIds ??
    (parsed.data.socialAccountId ? [parsed.data.socialAccountId] : []);

  if (!accountIds.length) {
    return NextResponse.json(
      {
        success: false,
        errorCode: "missing_accounts",
        errorMessage: "socialAccountId is required",
      },
      { status: 400 },
    );
  }

  try {
    const usageClient = getSupabaseEnv().hasServiceRole
      ? createAdminClient()
      : ctx.supabase;

    if (parsed.data.scheduledAt) {
      const when = new Date(parsed.data.scheduledAt).getTime();
      if (Number.isNaN(when) || when <= Date.now()) {
        return NextResponse.json(
          {
            success: false,
            errorCode: "invalid_scheduled_at",
            errorMessage: "scheduledAt must be a future ISO-8601 timestamp.",
          },
          { status: 400 },
        );
      }
      const { count } = await usageClient
        .from("posts")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", ctx.workspace.id)
        .eq("status", "scheduled");
      const scheduledCheck = await assertWithinPlanLimits(
        usageClient,
        ctx.workspace.id,
        ctx.workspace.plan_id,
        "scheduled_post",
        { count: count ?? 0 },
      );
      if (!scheduledCheck.ok) {
        return NextResponse.json(
          {
            success: false,
            errorCode: scheduledCheck.code,
            errorMessage: scheduledCheck.message,
          },
          { status: 402 },
        );
      }
    }

    const beforeUsage = await getUsage(usageClient, ctx.workspace.id);
    const planCheck = await assertWithinPlanLimits(
      usageClient,
      ctx.workspace.id,
      ctx.workspace.plan_id,
      "post",
    );
    if (!planCheck.ok) {
      return NextResponse.json(
        {
          success: false,
          errorCode: planCheck.code,
          errorMessage: planCheck.message,
        },
        { status: 402 },
      );
    }

    const outcome = await createAndPublish(ctx.supabase, {
      workspaceId: ctx.workspace.id,
      createdBy: ctx.user.id,
      source: "dashboard",
      text: parsed.data.text,
      mediaUrls: parsed.data.mediaUrls,
      accountIds,
      scheduledAt: parsed.data.scheduledAt,
    });

    await writeAuditEvent(ctx.supabase, {
      workspaceId: ctx.workspace.id,
      actorUserId: ctx.user.id,
      action: parsed.data.scheduledAt ? "publish.schedule" : "publish.create",
      resourceType: "post",
      resourceId: outcome.postId,
      details: {
        accountCount: accountIds.length,
        hasMedia: Boolean(parsed.data.mediaUrls?.length),
        status: outcome.status,
      },
    });

    if (outcome.duplicateOf && outcome.targets.length === 0) {
      return NextResponse.json(
        {
          success: false,
          postId: outcome.duplicateOf,
          errorCode: "duplicate_post",
          errorMessage:
            "An identical post was already created in the last 24 hours.",
        },
        { status: 409 },
      );
    }

    await incrementUsage(usageClient, ctx.workspace.id, { postsCreated: 1 });
    if (beforeUsage.postsCreated === 0) {
      trackConversion({
        name: "first_publish",
        workspaceId: ctx.workspace.id,
        planId: ctx.workspace.plan_id,
        postId: outcome.postId,
      });
    }

    if (outcome.status === "failed") {
      return NextResponse.json(
        {
          success: false,
          postId: outcome.postId,
          errorCode: "publish_failed",
          errorMessage:
            outcome.targets
              .map((t) => t.errorMessage)
              .filter(Boolean)
              .join("; ") || "Publish failed",
          targets: outcome.targets,
        },
        { status: 502 },
      );
    }

    const published = outcome.targets.find((t) => t.status === "published");

    return NextResponse.json({
      success: true,
      postId: outcome.postId,
      status: outcome.status,
      scheduledAt: outcome.scheduledAt ?? null,
      externalPostId: published?.externalPostId,
      permalink: published?.permalink,
      targets: outcome.targets,
    });
  } catch (err) {
    const e = err as { code?: string; status?: number; message?: string };
    return NextResponse.json(
      {
        success: false,
        errorCode: e.code ?? "publish_failed",
        errorMessage: e.message ?? "Publish failed",
      },
      { status: e.status ?? 500 },
    );
  }
}
