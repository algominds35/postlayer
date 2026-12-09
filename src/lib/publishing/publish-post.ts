import type { SupabaseClient } from "@supabase/supabase-js";
import { getSocialAdapter } from "@/adapters/social";
import type { SocialProviderId } from "@/adapters/social/types";
import { isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";
import { getMetaEnv, metaConfigErrorMessage } from "@/lib/meta/env";
import { decryptAccessToken } from "@/lib/social/accounts";
import { contentFingerprint } from "@/lib/api/fingerprint";
import { dispatchWebhookEvent } from "@/lib/webhooks/dispatch";

export type PublishAccountInput = {
  socialAccountId: string;
};

export type CreateAndPublishInput = {
  workspaceId: string;
  createdBy?: string | null;
  source: "dashboard" | "api" | "worker";
  text?: string;
  mediaUrls?: string[];
  accountIds: string[];
  scheduledAt?: string | null;
  idempotencyKey?: string | null;
  /** Skip duplicate fingerprint check when replaying a scheduled job */
  skipDuplicateCheck?: boolean;
  /** Existing post id when worker executes a scheduled publish */
  existingPostId?: string;
};

export type TargetResult = {
  socialAccountId: string;
  provider: string;
  status: "published" | "failed" | "pending" | "publishing";
  externalPostId?: string | null;
  permalink?: string | null;
  errorCode?: string;
  errorMessage?: string | null;
};

export type PublishOutcome = {
  postId: string;
  status: string;
  scheduledAt?: string | null;
  targets: TargetResult[];
  duplicateOf?: string;
};

async function loadAccounts(
  supabase: SupabaseClient,
  workspaceId: string,
  accountIds: string[],
) {
  const { data, error } = await supabase
    .from("social_accounts")
    .select("*")
    .eq("workspace_id", workspaceId)
    .in("id", accountIds);

  if (error) throw error;
  return data ?? [];
}

async function publishToAccount(
  supabase: SupabaseClient,
  account: {
    id: string;
    provider: string;
    external_account_id: string;
    display_name: string;
    avatar_url: string | null;
    access_token_encrypted: string | null;
    status: string;
  },
  postId: string,
  payload: { text?: string; mediaUrls?: string[] },
): Promise<TargetResult> {
  if (account.status !== "connected") {
    return {
      socialAccountId: account.id,
      provider: account.provider,
      status: "failed",
      errorCode: "account_disconnected",
      errorMessage: "Reconnect this account before publishing.",
    };
  }

  const provider = account.provider as SocialProviderId;
  if (provider === "meta_instagram" || provider === "meta_facebook") {
    if (!getMetaEnv().isConfigured) {
      return {
        socialAccountId: account.id,
        provider,
        status: "failed",
        errorCode: "meta_not_configured",
        errorMessage: metaConfigErrorMessage(),
      };
    }
  }

  if (!isTokenEncryptionConfigured()) {
    return {
      socialAccountId: account.id,
      provider,
      status: "failed",
      errorCode: "encryption_not_configured",
      errorMessage: "TOKEN_ENCRYPTION_KEY is required to decrypt stored tokens.",
    };
  }

  const adapter = getSocialAdapter(provider);
  if (!adapter || !adapter.isLive) {
    return {
      socialAccountId: account.id,
      provider,
      status: "failed",
      errorCode: "coming_soon",
      errorMessage: `${provider} publishing is not available yet.`,
    };
  }

  let accessToken: string;
  try {
    accessToken = decryptAccessToken(account.access_token_encrypted);
  } catch (err) {
    return {
      socialAccountId: account.id,
      provider,
      status: "failed",
      errorCode: "token_decrypt_failed",
      errorMessage:
        err instanceof Error ? err.message : "Could not decrypt access token",
    };
  }

  const { data: targetRow } = await supabase
    .from("post_targets")
    .upsert(
      {
        post_id: postId,
        social_account_id: account.id,
        status: "publishing",
      },
      { onConflict: "post_id,social_account_id" },
    )
    .select("id")
    .single();

  const result = await adapter.publish(
    accessToken,
    {
      provider,
      externalAccountId: account.external_account_id,
      displayName: account.display_name,
      avatarUrl: account.avatar_url,
    },
    { text: payload.text, mediaUrls: payload.mediaUrls },
  );

  if (result.success) {
    if (targetRow) {
      await supabase
        .from("post_targets")
        .update({
          status: "published",
          external_post_id: result.externalPostId,
          permalink: result.permalink ?? null,
          published_at: new Date().toISOString(),
          error_message: null,
        })
        .eq("id", targetRow.id);
    }
    return {
      socialAccountId: account.id,
      provider,
      status: "published",
      externalPostId: result.externalPostId,
      permalink: result.permalink ?? null,
    };
  }

  if (targetRow) {
    await supabase
      .from("post_targets")
      .update({
        status: "failed",
        error_message: result.errorMessage,
      })
      .eq("id", targetRow.id);
  }

  return {
    socialAccountId: account.id,
    provider,
    status: "failed",
    errorCode: result.errorCode,
    errorMessage: result.errorMessage,
  };
}

/**
 * Create a post (immediate or scheduled) and optionally publish now.
 * Never marks success without real adapter results.
 */
export async function createAndPublish(
  supabase: SupabaseClient,
  input: CreateAndPublishInput,
): Promise<PublishOutcome> {
  if (!input.accountIds.length) {
    throw Object.assign(new Error("At least one socialAccountId is required"), {
      code: "missing_accounts",
      status: 400,
    });
  }

  const accounts = await loadAccounts(
    supabase,
    input.workspaceId,
    input.accountIds,
  );

  if (accounts.length !== input.accountIds.length) {
    throw Object.assign(new Error("One or more accounts were not found in this workspace"), {
      code: "account_not_found",
      status: 404,
    });
  }

  const fingerprint = contentFingerprint({
    accountIds: input.accountIds,
    text: input.text,
    mediaUrls: input.mediaUrls,
  });

  if (!input.skipDuplicateCheck && !input.existingPostId) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { data: dup } = await supabase
      .from("posts")
      .select("id, status")
      .eq("workspace_id", input.workspaceId)
      .eq("content_fingerprint", fingerprint)
      .gte("created_at", since)
      .not("status", "in", "(canceled,failed)")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (dup) {
      return {
        postId: dup.id,
        status: dup.status,
        targets: [],
        duplicateOf: dup.id,
      };
    }
  }

  const isScheduled =
    Boolean(input.scheduledAt) &&
    new Date(input.scheduledAt!).getTime() > Date.now() + 5_000;

  let postId = input.existingPostId;

  if (!postId) {
    const { data: postRow, error: postError } = await supabase
      .from("posts")
      .insert({
        workspace_id: input.workspaceId,
        created_by: input.createdBy ?? null,
        status: isScheduled ? "scheduled" : "publishing",
        body: input.text ?? null,
        media_urls: input.mediaUrls ?? [],
        scheduled_at: isScheduled ? input.scheduledAt : null,
        idempotency_key: input.idempotencyKey ?? null,
        content_fingerprint: fingerprint,
        source: input.source,
      })
      .select("id")
      .single();

    if (postError || !postRow) {
      if (postError?.code === "23505" && input.idempotencyKey) {
        const { data: existing } = await supabase
          .from("posts")
          .select("id, status, scheduled_at")
          .eq("workspace_id", input.workspaceId)
          .eq("idempotency_key", input.idempotencyKey)
          .maybeSingle();
        if (existing) {
          return {
            postId: existing.id,
            status: existing.status,
            scheduledAt: existing.scheduled_at,
            targets: [],
            duplicateOf: existing.id,
          };
        }
      }
      throw Object.assign(
        new Error(postError?.message || "Could not create post"),
        { code: "post_create_failed", status: 500 },
      );
    }
    postId = postRow.id;
  }

  if (isScheduled && !input.existingPostId) {
    for (const account of accounts) {
      await supabase.from("post_targets").upsert(
        {
          post_id: postId,
          social_account_id: account.id,
          status: "pending",
        },
        { onConflict: "post_id,social_account_id" },
      );
    }

    await supabase.from("job_queue").insert({
      workspace_id: input.workspaceId,
      post_id: postId,
      job_type: "publish_post",
      run_at: input.scheduledAt,
      status: "pending",
      payload: {
        accountIds: input.accountIds,
        text: input.text ?? null,
        mediaUrls: input.mediaUrls ?? [],
      },
    });

    await dispatchWebhookEvent(supabase, input.workspaceId, "post.scheduled", {
      postId,
      scheduledAt: input.scheduledAt,
      accountIds: input.accountIds,
    });

    return {
      postId: postId!,
      status: "scheduled",
      scheduledAt: input.scheduledAt,
      targets: accounts.map((a) => ({
        socialAccountId: a.id,
        provider: a.provider,
        status: "pending" as const,
      })),
    };
  }

  if (!postId) {
    throw Object.assign(new Error("Missing post id"), {
      code: "post_create_failed",
      status: 500,
    });
  }

  const resolvedPostId = postId;

  // Immediate (or worker) publish
  await supabase
    .from("posts")
    .update({ status: "publishing", error_message: null })
    .eq("id", resolvedPostId);

  const targets: TargetResult[] = [];
  for (const account of accounts) {
    const target = await publishToAccount(supabase, account, resolvedPostId, {
      text: input.text,
      mediaUrls: input.mediaUrls,
    });
    targets.push(target);
  }

  const anySuccess = targets.some((t) => t.status === "published");
  const allFailed = targets.every((t) => t.status === "failed");
  const finalStatus = allFailed ? "failed" : anySuccess ? "published" : "failed";
  const errorMessage = allFailed
    ? targets.map((t) => t.errorMessage).filter(Boolean).join("; ")
    : null;

  await supabase
    .from("posts")
    .update({
      status: finalStatus,
      published_at: anySuccess ? new Date().toISOString() : null,
      error_message: errorMessage,
    })
    .eq("id", resolvedPostId);

  await dispatchWebhookEvent(
    supabase,
    input.workspaceId,
    finalStatus === "published" ? "post.published" : "post.failed",
    { postId: resolvedPostId, status: finalStatus, targets },
  );

  return {
    postId: resolvedPostId,
    status: finalStatus,
    targets,
  };
}

export async function cancelScheduledPost(
  supabase: SupabaseClient,
  workspaceId: string,
  postId: string,
) {
  const { data: post } = await supabase
    .from("posts")
    .select("id, status, workspace_id")
    .eq("id", postId)
    .eq("workspace_id", workspaceId)
    .maybeSingle();

  if (!post) {
    throw Object.assign(new Error("Post not found"), {
      code: "post_not_found",
      status: 404,
    });
  }

  if (post.status !== "scheduled") {
    throw Object.assign(
      new Error(`Only scheduled posts can be canceled (current: ${post.status})`),
      { code: "not_cancelable", status: 409 },
    );
  }

  await supabase
    .from("posts")
    .update({ status: "canceled" })
    .eq("id", postId);

  await supabase
    .from("job_queue")
    .update({
      status: "canceled",
      completed_at: new Date().toISOString(),
    })
    .eq("post_id", postId)
    .eq("status", "pending");

  await dispatchWebhookEvent(supabase, workspaceId, "post.canceled", { postId });

  return { postId, status: "canceled" as const };
}
