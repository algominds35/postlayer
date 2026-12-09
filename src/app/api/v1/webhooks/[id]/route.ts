import { withApiHandler } from "@/lib/api/auth";

type Params = { params: Promise<{ id: string }> };

export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params;
  return withApiHandler(request, async (ctx) => {
    const { data, error } = await ctx.admin
      .from("webhooks")
      .update({
        active: false,
        revoked_at: new Date().toISOString(),
        secret_encrypted: null,
      })
      .eq("workspace_id", ctx.workspace.id)
      .eq("id", id)
      .select("id, active, revoked_at")
      .maybeSingle();

    if (error || !data) {
      return {
        status: 404,
        body: {
          success: false,
          error: { code: "webhook_not_found", message: "Webhook not found" },
        },
      };
    }

    return {
      status: 200,
      body: { success: true, webhook: data },
    };
  });
}

export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  return withApiHandler(request, async (ctx) => {
    const { data, error } = await ctx.admin
      .from("webhooks")
      .select(
        "id, url, events, active, description, secret_prefix, secret_last_four, created_at, revoked_at",
      )
      .eq("workspace_id", ctx.workspace.id)
      .eq("id", id)
      .maybeSingle();

    if (error || !data) {
      return {
        status: 404,
        body: {
          success: false,
          error: { code: "webhook_not_found", message: "Webhook not found" },
        },
      };
    }

    const { data: deliveries } = await ctx.admin
      .from("webhook_deliveries")
      .select(
        "id, event_type, status_code, success, error_message, attempt, created_at",
      )
      .eq("webhook_id", id)
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: false })
      .limit(25);

    return {
      status: 200,
      body: {
        success: true,
        webhook: data,
        deliveries: deliveries ?? [],
      },
    };
  });
}
