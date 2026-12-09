import { withApiHandler } from "@/lib/api/auth";
import { dispatchWebhookEvent } from "@/lib/webhooks/dispatch";
import { toPublicAccount, type SocialAccountRow } from "@/lib/social/accounts";

type Params = { params: Promise<{ id: string }> };

function serializeAccount(row: SocialAccountRow) {
  const pub = toPublicAccount(row);
  return {
    id: pub.id,
    provider: pub.provider,
    displayName: pub.display_name,
    externalAccountId: pub.external_account_id,
    status: pub.status,
    avatarUrl: pub.avatar_url,
    tokenExpiresAt: pub.token_expires_at,
    createdAt: pub.created_at,
    updatedAt: pub.updated_at,
  };
}

export async function GET(request: Request, { params }: Params) {
  const { id } = await params;
  return withApiHandler(request, async (ctx) => {
    const { data, error } = await ctx.admin
      .from("social_accounts")
      .select(
        "id, workspace_id, provider, external_account_id, display_name, avatar_url, token_expires_at, scopes, metadata, status, meta_user_id, created_at, updated_at, access_token_encrypted, refresh_token_encrypted",
      )
      .eq("workspace_id", ctx.workspace.id)
      .eq("id", id)
      .maybeSingle();

    if (error || !data) {
      return {
        status: 404,
        body: {
          success: false,
          error: { code: "account_not_found", message: "Account not found" },
        },
      };
    }

    return {
      status: 200,
      body: { success: true, account: serializeAccount(data as SocialAccountRow) },
    };
  });
}

/** Disconnect — clears encrypted tokens; never invents a successful reconnect. */
export async function DELETE(request: Request, { params }: Params) {
  const { id } = await params;
  return withApiHandler(request, async (ctx) => {
    const { data, error } = await ctx.admin
      .from("social_accounts")
      .update({
        status: "disconnected",
        access_token_encrypted: null,
        refresh_token_encrypted: null,
        updated_at: new Date().toISOString(),
      })
      .eq("workspace_id", ctx.workspace.id)
      .eq("id", id)
      .select("id, status")
      .maybeSingle();

    if (error || !data) {
      return {
        status: 404,
        body: {
          success: false,
          error: { code: "account_not_found", message: "Account not found" },
        },
      };
    }

    await dispatchWebhookEvent(ctx.admin, ctx.workspace.id, "account.disconnected", {
      socialAccountId: data.id,
    });

    return {
      status: 200,
      body: {
        success: true,
        account: { id: data.id, status: data.status },
      },
    };
  });
}
