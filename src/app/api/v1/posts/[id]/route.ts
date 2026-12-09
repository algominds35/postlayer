import { withApiHandler } from "@/lib/api/auth";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  return withApiHandler(request, async (ctx) => {
    const { data, error } = await ctx.admin
      .from("posts")
      .select(
        "id, status, body, media_urls, scheduled_at, published_at, error_message, source, content_fingerprint, created_at, updated_at, post_targets(id, social_account_id, external_post_id, permalink, status, error_message, published_at)",
      )
      .eq("workspace_id", ctx.workspace.id)
      .eq("id", id)
      .maybeSingle();

    if (error || !data) {
      return {
        status: 404,
        body: {
          success: false,
          error: { code: "post_not_found", message: "Post not found" },
        },
      };
    }

    return {
      status: 200,
      body: {
        success: true,
        post: {
          id: data.id,
          status: data.status,
          body: data.body,
          mediaUrls: data.media_urls,
          scheduledAt: data.scheduled_at,
          publishedAt: data.published_at,
          errorMessage: data.error_message,
          source: data.source,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
          targets: data.post_targets,
        },
      },
    };
  });
}
