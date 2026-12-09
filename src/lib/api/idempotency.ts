import type { SupabaseClient } from "@supabase/supabase-js";
import { requestBodyHash } from "./fingerprint";

const TTL_HOURS = 24;

export async function lookupIdempotency(
  admin: SupabaseClient,
  workspaceId: string,
  key: string,
) {
  const { data } = await admin
    .from("idempotency_keys")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("idempotency_key", key)
    .maybeSingle();

  if (!data) return null;
  if (new Date(data.expires_at).getTime() < Date.now()) {
    await admin.from("idempotency_keys").delete().eq("id", data.id);
    return null;
  }
  return data as {
    id: string;
    request_path: string;
    request_hash: string;
    response_status: number;
    response_body: Record<string, unknown>;
  };
}

export async function storeIdempotency(
  admin: SupabaseClient,
  opts: {
    workspaceId: string;
    apiKeyId: string | null;
    key: string;
    path: string;
    body: unknown;
    responseStatus: number;
    responseBody: Record<string, unknown>;
  },
) {
  const expires = new Date(Date.now() + TTL_HOURS * 60 * 60 * 1000).toISOString();
  await admin.from("idempotency_keys").upsert(
    {
      workspace_id: opts.workspaceId,
      api_key_id: opts.apiKeyId,
      idempotency_key: opts.key,
      request_path: opts.path,
      request_hash: requestBodyHash(opts.body),
      response_status: opts.responseStatus,
      response_body: opts.responseBody,
      expires_at: expires,
    },
    { onConflict: "workspace_id,idempotency_key" },
  );
}

export { requestBodyHash };
