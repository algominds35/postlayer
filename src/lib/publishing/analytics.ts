import type { SupabaseClient } from "@supabase/supabase-js";
import { metaGraphRequest, MetaGraphError } from "@/adapters/social/meta/graph";
import { isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";
import { getMetaEnv, metaConfigErrorMessage } from "@/lib/meta/env";
import { decryptAccessToken } from "@/lib/social/accounts";

export type AnalyticsResult =
  | {
      supported: true;
      provider: string;
      externalPostId: string;
      metrics: Record<string, unknown>;
    }
  | {
      supported: false;
      reason: string;
      code: string;
    };

/**
 * Fetch platform analytics only when Meta is configured and a real external
 * post id exists. Never invent engagement numbers.
 */
export async function fetchPostAnalytics(
  supabase: SupabaseClient,
  workspaceId: string,
  opts: { postId?: string; socialAccountId?: string },
): Promise<AnalyticsResult> {
  if (!opts.postId && !opts.socialAccountId) {
    return {
      supported: false,
      code: "missing_params",
      reason: "Provide postId and optionally socialAccountId.",
    };
  }

  if (!getMetaEnv().isConfigured) {
    return {
      supported: false,
      code: "meta_not_configured",
      reason: metaConfigErrorMessage(),
    };
  }

  if (!isTokenEncryptionConfigured()) {
    return {
      supported: false,
      code: "encryption_not_configured",
      reason: "TOKEN_ENCRYPTION_KEY is required.",
    };
  }

  if (!opts.postId) {
    return {
      supported: false,
      code: "missing_params",
      reason: "postId is required to look up a published target.",
    };
  }

  const { data: post } = await supabase
    .from("posts")
    .select("id")
    .eq("id", opts.postId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (!post) {
    return {
      supported: false,
      code: "target_not_found",
      reason: "Post not found in this workspace.",
    };
  }

  let targetQuery = supabase
    .from("post_targets")
    .select("id, external_post_id, status, social_account_id")
    .eq("post_id", opts.postId)
    .eq("status", "published");

  if (opts.socialAccountId) {
    targetQuery = targetQuery.eq("social_account_id", opts.socialAccountId);
  }

  const { data: targets } = await targetQuery.limit(1);
  const target = targets?.[0];
  if (!target?.external_post_id) {
    return {
      supported: false,
      code: "target_not_found",
      reason:
        "No published target found. Analytics require a real platform post id from a successful publish.",
    };
  }

  const { data: account } = await supabase
    .from("social_accounts")
    .select("id, provider, access_token_encrypted, status")
    .eq("id", target.social_account_id)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (!account) {
    return {
      supported: false,
      code: "target_not_found",
      reason: "Connected account missing for this target.",
    };
  }

  if (account.status !== "connected") {
    return {
      supported: false,
      code: "account_disconnected",
      reason: "Reconnect the account to query insights.",
    };
  }

  const provider = account.provider;
  if (provider !== "meta_instagram" && provider !== "meta_facebook") {
    return {
      supported: false,
      code: "unsupported_provider",
      reason: `Analytics are not implemented for ${provider}.`,
    };
  }

  let accessToken: string;
  try {
    accessToken = decryptAccessToken(account.access_token_encrypted);
  } catch (err) {
    return {
      supported: false,
      code: "token_decrypt_failed",
      reason: err instanceof Error ? err.message : "decrypt failed",
    };
  }

  try {
    if (provider === "meta_instagram") {
      const insights = await metaGraphRequest<{ data?: unknown[] }>(
        `/${target.external_post_id}/insights`,
        {
          accessToken,
          searchParams: {
            metric: "impressions,reach,likes,comments,saved",
          },
        },
      );
      return {
        supported: true,
        provider,
        externalPostId: target.external_post_id,
        metrics: { insights: insights.data ?? insights },
      };
    }

    const insights = await metaGraphRequest<{ data?: unknown[] }>(
      `/${target.external_post_id}/insights`,
      {
        accessToken,
        searchParams: {
          metric: "post_impressions,post_engaged_users",
        },
      },
    );
    return {
      supported: true,
      provider,
      externalPostId: target.external_post_id,
      metrics: { insights: insights.data ?? insights },
    };
  } catch (err) {
    const message =
      err instanceof MetaGraphError
        ? err.message
        : err instanceof Error
          ? err.message
          : "insights_failed";
    return {
      supported: false,
      code: "insights_upstream_error",
      reason: message,
    };
  }
}
