import { NextResponse } from "next/server";
import { z } from "zod";
import { getSocialAdapter } from "@/adapters/social";
import type { SocialProviderId } from "@/adapters/social/types";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { getMetaEnv, metaConfigErrorMessage } from "@/lib/meta/env";
import { decryptAccessToken } from "@/lib/social/accounts";
import { isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";

const bodySchema = z.object({
  socialAccountId: z.string().uuid(),
  text: z.string().max(5000).optional(),
  mediaUrls: z.array(z.string().url()).max(10).optional(),
});

export async function POST(request: Request) {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json(
      {
        success: false,
        errorCode: ctx.reason,
        errorMessage:
          ctx.reason === "not_configured"
            ? "Supabase is not configured"
            : "Authentication required",
      },
      { status: 401 },
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        errorCode: "invalid_body",
        errorMessage: "Invalid publish payload",
      },
      { status: 400 },
    );
  }

  const { socialAccountId, text, mediaUrls } = parsed.data;

  const { data: account, error } = await ctx.supabase
    .from("social_accounts")
    .select("*")
    .eq("id", socialAccountId)
    .eq("workspace_id", ctx.workspace.id)
    .maybeSingle();

  if (error || !account) {
    return NextResponse.json(
      {
        success: false,
        errorCode: "account_not_found",
        errorMessage: "Connected account not found",
      },
      { status: 404 },
    );
  }

  if (account.status !== "connected") {
    return NextResponse.json(
      {
        success: false,
        errorCode: "account_disconnected",
        errorMessage: "Reconnect this account before publishing.",
      },
      { status: 409 },
    );
  }

  const provider = account.provider as SocialProviderId;
  if (provider === "meta_instagram" || provider === "meta_facebook") {
    if (!getMetaEnv().isConfigured) {
      return NextResponse.json(
        {
          success: false,
          errorCode: "meta_not_configured",
          errorMessage: metaConfigErrorMessage(),
        },
        { status: 503 },
      );
    }
  }

  if (!isTokenEncryptionConfigured()) {
    return NextResponse.json(
      {
        success: false,
        errorCode: "encryption_not_configured",
        errorMessage: "TOKEN_ENCRYPTION_KEY is required to decrypt stored tokens.",
      },
      { status: 503 },
    );
  }

  const adapter = getSocialAdapter(provider);
  if (!adapter || !adapter.isLive) {
    return NextResponse.json(
      {
        success: false,
        errorCode: "coming_soon",
        errorMessage: `${provider} publishing is not available yet.`,
      },
      { status: 501 },
    );
  }

  let accessToken: string;
  try {
    accessToken = decryptAccessToken(account.access_token_encrypted);
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        errorCode: "token_decrypt_failed",
        errorMessage:
          err instanceof Error ? err.message : "Could not decrypt access token",
      },
      { status: 500 },
    );
  }

  const { data: postRow, error: postError } = await ctx.supabase
    .from("posts")
    .insert({
      workspace_id: ctx.workspace.id,
      created_by: ctx.user.id,
      status: "publishing",
      body: text ?? null,
      media_urls: mediaUrls ?? [],
    })
    .select("id")
    .single();

  if (postError || !postRow) {
    return NextResponse.json(
      {
        success: false,
        errorCode: "post_create_failed",
        errorMessage: postError?.message || "Could not create post row",
      },
      { status: 500 },
    );
  }

  const { data: targetRow } = await ctx.supabase
    .from("post_targets")
    .insert({
      post_id: postRow.id,
      social_account_id: account.id,
      status: "publishing",
    })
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
    { text, mediaUrls },
  );

  if (result.success) {
    await ctx.supabase
      .from("posts")
      .update({
        status: "published",
        published_at: new Date().toISOString(),
        error_message: null,
      })
      .eq("id", postRow.id);

    if (targetRow) {
      await ctx.supabase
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

    return NextResponse.json({
      success: true,
      postId: postRow.id,
      externalPostId: result.externalPostId,
      permalink: result.permalink,
    });
  }

  await ctx.supabase
    .from("posts")
    .update({
      status: "failed",
      error_message: result.errorMessage,
    })
    .eq("id", postRow.id);

  if (targetRow) {
    await ctx.supabase
      .from("post_targets")
      .update({
        status: "failed",
        error_message: result.errorMessage,
      })
      .eq("id", targetRow.id);
  }

  return NextResponse.json(
    {
      success: false,
      postId: postRow.id,
      errorCode: result.errorCode,
      errorMessage: result.errorMessage,
    },
    { status: 502 },
  );
}
