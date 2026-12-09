import { NextResponse } from "next/server";
import {
  discoverMetaPages,
  exchangeCodeForUserToken,
  exchangeForLongLivedUserToken,
  fetchMetaUser,
} from "@/adapters/social/meta/oauth";
import { encryptSecret, hashOpaqueToken, isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { getMetaEnv, metaConfigErrorMessage } from "@/lib/meta/env";

function redirectAccounts(origin: string, params: Record<string, string>) {
  const target = new URL("/dashboard/accounts", origin);
  for (const [k, v] of Object.entries(params)) {
    target.searchParams.set(k, v);
  }
  return NextResponse.redirect(target);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const oauthError = url.searchParams.get("error");
  const errorDescription = url.searchParams.get("error_description");

  if (oauthError) {
    return redirectAccounts(url.origin, {
      error: errorDescription || oauthError || "Meta OAuth cancelled",
    });
  }

  if (!code || !state) {
    return redirectAccounts(url.origin, {
      error: "Missing OAuth code or state",
    });
  }

  const meta = getMetaEnv();
  if (!meta.isConfigured) {
    return redirectAccounts(url.origin, { error: metaConfigErrorMessage() });
  }
  if (!isTokenEncryptionConfigured()) {
    return redirectAccounts(url.origin, {
      error: "TOKEN_ENCRYPTION_KEY is required to store Meta tokens.",
    });
  }

  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.redirect(
      new URL(
        ctx.reason === "not_configured"
          ? "/login?error=supabase_not_configured"
          : "/login",
        url.origin,
      ),
    );
  }

  const stateHash = hashOpaqueToken(state);
  const { data: oauthState, error: stateError } = await ctx.supabase
    .from("oauth_states")
    .select("*")
    .eq("state_hash", stateHash)
    .eq("user_id", ctx.user.id)
    .is("consumed_at", null)
    .maybeSingle();

  if (stateError || !oauthState) {
    return redirectAccounts(url.origin, {
      error: "Invalid or expired OAuth state",
    });
  }

  if (new Date(oauthState.expires_at).getTime() < Date.now()) {
    return redirectAccounts(url.origin, { error: "OAuth state expired" });
  }

  await ctx.supabase
    .from("oauth_states")
    .update({ consumed_at: new Date().toISOString() })
    .eq("id", oauthState.id);

  const provider = oauthState.provider as "meta_instagram" | "meta_facebook";

  try {
    const shortLived = await exchangeCodeForUserToken(code);
    const longLived = await exchangeForLongLivedUserToken(shortLived.accessToken);
    const user = await fetchMetaUser(longLived.accessToken);
    const pages = await discoverMetaPages(longLived.accessToken);

    const candidates =
      provider === "meta_instagram"
        ? pages
            .filter((p) => p.igUserId)
            .map((p) => ({
              externalAccountId: p.igUserId!,
              displayName: p.igUsername ? `@${p.igUsername}` : p.pageName,
              avatarUrl: p.igAvatarUrl ?? null,
              pageId: p.pageId,
              pageName: p.pageName,
              // Page token used for IG publish (Facebook Login path)
              accessToken: p.pageAccessToken,
            }))
        : pages.map((p) => ({
            externalAccountId: p.pageId,
            displayName: p.pageName,
            avatarUrl: null as string | null,
            pageId: p.pageId,
            pageName: p.pageName,
            accessToken: p.pageAccessToken,
          }));

    if (candidates.length === 0) {
      return redirectAccounts(url.origin, {
        error:
          provider === "meta_instagram"
            ? "No Instagram Business/Creator accounts linked to your Pages were found."
            : "No Facebook Pages were found for this user.",
      });
    }

    // Store candidates without plaintext tokens in JSON — encrypt each token field.
    const safeCandidates = candidates.map((c) => ({
      externalAccountId: c.externalAccountId,
      displayName: c.displayName,
      avatarUrl: c.avatarUrl,
      pageId: c.pageId,
      pageName: c.pageName,
      accessTokenEncrypted: encryptSecret(c.accessToken),
    }));

    const { data: session, error: sessionError } = await ctx.supabase
      .from("meta_connect_sessions")
      .insert({
        workspace_id: ctx.workspace.id,
        user_id: ctx.user.id,
        provider,
        meta_user_id: user.id,
        user_token_encrypted: encryptSecret(longLived.accessToken),
        candidates: safeCandidates,
        expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      })
      .select("id")
      .single();

    if (sessionError || !session) {
      return redirectAccounts(url.origin, {
        error:
          "Could not create connect session. Apply migration 002_phase2_meta.sql.",
      });
    }

    return NextResponse.redirect(
      new URL(`/dashboard/accounts/select?session=${session.id}`, url.origin),
    );
  } catch (err) {
    return redirectAccounts(url.origin, {
      error:
        err instanceof Error
          ? err.message
          : "Meta OAuth token exchange failed",
    });
  }
}
