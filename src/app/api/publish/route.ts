import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { createAndPublish } from "@/lib/publishing/publish-post";
import { writeAuditEvent } from "@/lib/security/audit";
import { assertSafeMediaUrls } from "@/lib/security/safe-url";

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
