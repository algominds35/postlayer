import { NextResponse } from "next/server";
import { z } from "zod";
import { requireWorkspaceContext } from "@/lib/auth-context";
import {
  MEDIA_REQUIREMENTS,
  createPresignedUpload,
  getS3Env,
  s3ConfigErrorMessage,
} from "@/lib/storage/s3";

const bodySchema = z.object({
  filename: z.string().min(1).max(200),
  contentType: z.string().min(1),
  byteSize: z.number().int().positive(),
});

/**
 * Media upload scaffolding. Never reports success without a real presign implementation.
 */
export async function POST(request: Request) {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  if (!getS3Env().isConfigured) {
    return NextResponse.json(
      {
        error: s3ConfigErrorMessage(),
        requirements: MEDIA_REQUIREMENTS,
      },
      { status: 503 },
    );
  }

  const result = await createPresignedUpload({
    workspaceId: ctx.workspace.id,
    filename: parsed.data.filename,
    contentType: parsed.data.contentType,
    byteSize: parsed.data.byteSize,
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        error: result.errorMessage,
        errorCode: result.errorCode,
        requirements: MEDIA_REQUIREMENTS,
      },
      { status: result.errorCode === "s3_not_configured" ? 503 : 501 },
    );
  }

  return NextResponse.json(result);
}

export async function GET() {
  return NextResponse.json({
    configured: getS3Env().isConfigured,
    requirements: MEDIA_REQUIREMENTS,
    note: getS3Env().isConfigured
      ? "Credentials present; SigV4 presign still required for live uploads."
      : s3ConfigErrorMessage(),
  });
}
