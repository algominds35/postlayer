import { withApiHandler } from "@/lib/api/auth";
import { toPublicAccount, type SocialAccountRow } from "@/lib/social/accounts";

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

export async function GET(request: Request) {
  return withApiHandler(request, async (ctx) => {
    const { data, error } = await ctx.admin
      .from("social_accounts")
      .select(
        "id, workspace_id, provider, external_account_id, display_name, avatar_url, token_expires_at, scopes, metadata, status, meta_user_id, created_at, updated_at, access_token_encrypted, refresh_token_encrypted",
      )
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: true });

    if (error) {
      return {
        status: 500,
        body: {
          success: false,
          error: { code: "list_failed", message: error.message },
        },
      };
    }

    const accounts = ((data ?? []) as SocialAccountRow[]).map(serializeAccount);

    return {
      status: 200,
      body: {
        success: true,
        accounts,
        connectHint:
          "Connect Instagram/Facebook via the dashboard OAuth flow (/dashboard/accounts). API keys cannot start Meta OAuth alone.",
      },
    };
  });
}
