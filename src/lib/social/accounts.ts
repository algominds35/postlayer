import type { SupabaseClient } from "@supabase/supabase-js";
import type { SocialProviderId } from "@/adapters/social/types";
import { decryptSecret, encryptSecret } from "@/lib/crypto/token-encryption";

export type SocialAccountRow = {
  id: string;
  workspace_id: string;
  provider: SocialProviderId;
  external_account_id: string;
  display_name: string;
  avatar_url: string | null;
  access_token_encrypted: string | null;
  refresh_token_encrypted: string | null;
  token_expires_at: string | null;
  scopes: string[] | null;
  metadata: Record<string, unknown>;
  status: "connected" | "disconnected" | "error" | "pending";
  meta_user_id: string | null;
  created_at: string;
  updated_at: string;
};

export type PublicSocialAccount = Omit<
  SocialAccountRow,
  "access_token_encrypted" | "refresh_token_encrypted"
>;

export function toPublicAccount(row: SocialAccountRow): PublicSocialAccount {
  const {
    access_token_encrypted: _a,
    refresh_token_encrypted: _r,
    ...rest
  } = row;
  return rest;
}

export async function listWorkspaceAccounts(
  supabase: SupabaseClient,
  workspaceId: string,
) {
  const { data, error } = await supabase
    .from("social_accounts")
    .select(
      "id, workspace_id, provider, external_account_id, display_name, avatar_url, token_expires_at, scopes, metadata, status, meta_user_id, created_at, updated_at, access_token_encrypted, refresh_token_encrypted",
    )
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return (data ?? []) as SocialAccountRow[];
}

export function encryptAccessToken(token: string) {
  return encryptSecret(token);
}

export function decryptAccessToken(encrypted: string | null) {
  if (!encrypted) {
    throw new Error("Connected account has no stored access token.");
  }
  return decryptSecret(encrypted);
}
