import { NextResponse } from "next/server";
import { z } from "zod";
import { scopesForProvider } from "@/lib/meta/env";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { decryptSecret, isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";
import { checkPlanLimit } from "@/lib/billing/limits";

const bodySchema = z.object({
  sessionId: z.string().uuid(),
  externalAccountIds: z.array(z.string().min(1)).min(1),
});

type Candidate = {
  externalAccountId: string;
  displayName: string;
  avatarUrl: string | null;
  pageId: string;
  pageName: string;
  accessTokenEncrypted: string;
};

export async function POST(request: Request) {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    return NextResponse.json(
      { error: ctx.reason === "not_configured" ? "supabase_not_configured" : "unauthenticated" },
      { status: 401 },
    );
  }

  if (!isTokenEncryptionConfigured()) {
    return NextResponse.json(
      { error: "TOKEN_ENCRYPTION_KEY is required" },
      { status: 503 },
    );
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { sessionId, externalAccountIds } = parsed.data;

  const { data: session, error } = await ctx.supabase
    .from("meta_connect_sessions")
    .select("*")
    .eq("id", sessionId)
    .eq("user_id", ctx.user.id)
    .eq("workspace_id", ctx.workspace.id)
    .is("consumed_at", null)
    .maybeSingle();

  if (error || !session) {
    return NextResponse.json({ error: "Connect session not found" }, { status: 404 });
  }

  if (new Date(session.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: "Connect session expired" }, { status: 410 });
  }

  const candidates = (session.candidates ?? []) as Candidate[];
  const selected = candidates.filter((c) =>
    externalAccountIds.includes(c.externalAccountId),
  );

  if (selected.length === 0) {
    return NextResponse.json({ error: "No matching accounts selected" }, { status: 400 });
  }

  const provider = session.provider as "meta_instagram" | "meta_facebook";
  const scopes = scopesForProvider(provider);
  const now = new Date().toISOString();

  const { data: existingAccounts } = await ctx.supabase
    .from("social_accounts")
    .select("external_account_id, status")
    .eq("workspace_id", ctx.workspace.id)
    .eq("status", "connected");

  const connectedIds = new Set(
    (existingAccounts ?? []).map((a) => a.external_account_id as string),
  );
  const newCount = selected.filter(
    (s) => !connectedIds.has(s.externalAccountId),
  ).length;

  if (newCount > 0) {
    const planCheck = checkPlanLimit({
      planId: ctx.workspace.plan_id,
      kind: "connected_account",
      used: connectedIds.size,
      delta: newCount,
    });
    if (!planCheck.ok) {
      return NextResponse.json(
        { error: planCheck.code, message: planCheck.message },
        { status: 402 },
      );
    }
  }

  for (const account of selected) {
    // Ensure ciphertext decrypts before write (never log token).
    decryptSecret(account.accessTokenEncrypted);

    const { error: upsertError } = await ctx.supabase.from("social_accounts").upsert(
      {
        workspace_id: ctx.workspace.id,
        provider,
        external_account_id: account.externalAccountId,
        display_name: account.displayName,
        avatar_url: account.avatarUrl,
        access_token_encrypted: account.accessTokenEncrypted,
        refresh_token_encrypted: null,
        token_expires_at: null,
        scopes,
        metadata: {
          pageId: account.pageId,
          pageName: account.pageName,
        },
        status: "connected",
        meta_user_id: session.meta_user_id,
        updated_at: now,
      },
      { onConflict: "workspace_id,provider,external_account_id" },
    );

    if (upsertError) {
      return NextResponse.json(
        { error: upsertError.message || "Failed to save connected account" },
        { status: 500 },
      );
    }
  }

  await ctx.supabase
    .from("meta_connect_sessions")
    .update({ consumed_at: now })
    .eq("id", session.id);

  return NextResponse.json({
    ok: true,
    connected: selected.map((s) => ({
      provider,
      externalAccountId: s.externalAccountId,
      displayName: s.displayName,
    })),
  });
}
