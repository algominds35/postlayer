import { z } from "zod";
import { withApiHandler } from "@/lib/api/auth";
import { ApiHttpError } from "@/lib/api/errors";
import { incrementUsage } from "@/lib/api/usage";
import {
  MEDIA_REQUIREMENTS,
  createPresignedUpload,
  getS3Env,
  s3ConfigErrorMessage,
} from "@/lib/storage/s3";

const bodySchema = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.string().min(1),
  byteSize: z.number().int().positive().max(100 * 1024 * 1024),
});

export async function GET(request: Request) {
  return withApiHandler(request, async () => ({
    status: 200,
    body: {
      success: true,
      configured: getS3Env().isConfigured,
      requirements: MEDIA_REQUIREMENTS,
      note: getS3Env().isConfigured
        ? "Credentials present; SigV4 presign still required for live uploads."
        : s3ConfigErrorMessage(),
    },
  }));
}

export async function POST(request: Request) {
  return withApiHandler(request, async (ctx, rawBody) => {
    const parsed = bodySchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new ApiHttpError(400, "invalid_body", "Invalid media upload payload", {
        issues: parsed.error.issues,
      });
    }

    if (!getS3Env().isConfigured) {
      throw new ApiHttpError(503, "s3_not_configured", s3ConfigErrorMessage(), {
        requirements: MEDIA_REQUIREMENTS,
      });
    }

    const result = await createPresignedUpload({
      workspaceId: ctx.workspace.id,
      filename: parsed.data.filename,
      contentType: parsed.data.contentType,
      byteSize: parsed.data.byteSize,
    });

    if (!result.ok) {
      throw new ApiHttpError(
        result.errorCode === "s3_not_configured" ? 503 : 501,
        result.errorCode,
        result.errorMessage,
        { requirements: MEDIA_REQUIREMENTS },
      );
    }

    const { data: asset } = await ctx.admin
      .from("media_assets")
      .insert({
        workspace_id: ctx.workspace.id,
        storage_key: result.storageKey,
        filename: parsed.data.filename,
        content_type: parsed.data.contentType,
        byte_size: parsed.data.byteSize,
        public_url: result.publicUrl,
        status: "pending",
      })
      .select("id, storage_key, public_url, status")
      .single();

    await incrementUsage(ctx.admin, ctx.workspace.id, {
      mediaBytes: parsed.data.byteSize,
    });

    return {
      status: 200,
      body: {
        success: true,
        media: asset,
        upload: {
          url: result.uploadUrl,
          headers: result.headers,
          publicUrl: result.publicUrl,
          note: result.note,
        },
      },
    };
  });
}
