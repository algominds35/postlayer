import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { buildMetaAuthorizationUrl } from "@/adapters/social/meta/oauth";
import { hashOpaqueToken, isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { getMetaEnv, metaConfigErrorMessage } from "@/lib/meta/env";
import { writeAuditEvent } from "@/lib/security/audit";

const LIVE_PROVIDERS = new Set(["meta_instagram", "meta_facebook"]);

export async function GET(request: Request) {
  const url = new URL(request.url);
  const provider = url.searchParams.get("provider") ?? "";
  const reconnectAccountId = url.searchParams.get("reconnect") ?? undefined;

  if (!LIVE_PROVIDERS.has(provider)) {
    return NextResponse.redirect(
      new URL(
        `/dashboard/accounts?error=${encodeURIComponent("Unsupported or coming-soon provider")}`,
        url.origin,
      ),
    );
  }

  const meta = getMetaEnv();
  if (!meta.isConfigured) {
    return NextResponse.redirect(
      new URL(
        `/dashboard/accounts?error=${encodeURIComponent(metaConfigErrorMessage())}`,
        url.origin,
      ),
    );
  }

  if (!isTokenEncryptionConfigured()) {
    return NextResponse.redirect(
      new URL(
        `/dashboard/accounts?error=${encodeURIComponent("TOKEN_ENCRYPTION_KEY is required before connecting Meta accounts.")}`,
        url.origin,
      ),
    );
  }

  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    const target =
      ctx.reason === "not_configured"
        ? "/login?error=supabase_not_configured"
        : "/login";
    return NextResponse.redirect(new URL(target, url.origin));
  }

  const state = randomBytes(24).toString("base64url");
  const stateHash = hashOpaqueToken(state);
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  const { error } = await ctx.supabase.from("oauth_states").insert({
    state_hash: stateHash,
    workspace_id: ctx.workspace.id,
    user_id: ctx.user.id,
    provider,
    redirect_path: reconnectAccountId
      ? `/dashboard/accounts?reconnected=${reconnectAccountId}`
      : "/dashboard/accounts",
    expires_at: expiresAt,
  });

  if (error) {
    return NextResponse.redirect(
      new URL(
        `/dashboard/accounts?error=${encodeURIComponent("Could not start OAuth (apply migration 002_phase2_meta.sql).")}`,
        url.origin,
      ),
    );
  }

  try {
    const authUrl = buildMetaAuthorizationUrl({
      provider: provider as "meta_instagram" | "meta_facebook",
      state,
      rerequest: Boolean(reconnectAccountId),
    });
    await writeAuditEvent(ctx.supabase, {
      workspaceId: ctx.workspace.id,
      actorUserId: ctx.user.id,
      action: reconnectAccountId ? "account.reconnect" : "oauth.start",
      resourceType: "social_account",
      resourceId: reconnectAccountId ?? null,
      details: { provider },
    });
    return NextResponse.redirect(authUrl);
  } catch (err) {
    return NextResponse.redirect(
      new URL(
        `/dashboard/accounts?error=${encodeURIComponent(err instanceof Error ? err.message : "OAuth start failed")}`,
        url.origin,
      ),
    );
  }
}
