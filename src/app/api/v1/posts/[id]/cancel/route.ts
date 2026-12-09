import { withApiHandler } from "@/lib/api/auth";
import { ApiHttpError } from "@/lib/api/errors";
import { cancelScheduledPost } from "@/lib/publishing/publish-post";

type Params = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Params) {
  const { id } = await params;
  return withApiHandler(request, async (ctx) => {
    try {
      const result = await cancelScheduledPost(ctx.admin, ctx.workspace.id, id);
      return { status: 200, body: { success: true, ...result } };
    } catch (err) {
      const e = err as { code?: string; status?: number; message?: string };
      throw new ApiHttpError(
        e.status ?? 500,
        e.code ?? "cancel_failed",
        e.message ?? "Cancel failed",
      );
    }
  });
}
