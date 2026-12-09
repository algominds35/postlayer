import { withApiHandler } from "@/lib/api/auth";
import { fetchPostAnalytics } from "@/lib/publishing/analytics";

export async function GET(request: Request) {
  return withApiHandler(request, async (ctx) => {
    const url = new URL(request.url);
    const postId = url.searchParams.get("postId") ?? undefined;
    const socialAccountId =
      url.searchParams.get("socialAccountId") ?? undefined;

    const result = await fetchPostAnalytics(ctx.admin, ctx.workspace.id, {
      postId,
      socialAccountId,
    });

    if (!result.supported) {
      const status =
        result.code === "missing_params"
          ? 400
          : result.code === "target_not_found"
            ? 404
            : result.code === "insights_upstream_error"
              ? 502
              : result.code === "unsupported_provider"
                ? 501
                : 503;

      return {
        status,
        body: {
          success: false,
          error: {
            code: result.code,
            message: result.reason,
          },
          note: "PostLayer never invents analytics. Metrics only appear after a real publish and when Meta returns insights.",
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        analytics: result,
      },
    };
  });
}
