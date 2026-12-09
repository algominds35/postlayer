import { NextResponse } from "next/server";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { cancelScheduledPost } from "@/lib/publishing/publish-post";

type Params = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Params) {
  const { id } = await params;
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await cancelScheduledPost(ctx.supabase, ctx.workspace.id, id);
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    const e = err as { code?: string; status?: number; message?: string };
    return NextResponse.json(
      { success: false, error: e.message ?? "Cancel failed", code: e.code },
      { status: e.status ?? 500 },
    );
  }
}
