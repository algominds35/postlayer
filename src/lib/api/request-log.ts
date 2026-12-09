import { createHash } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function logApiRequest(
  admin: SupabaseClient,
  opts: {
    workspaceId: string;
    apiKeyId: string | null;
    method: string;
    path: string;
    statusCode: number;
    durationMs: number;
    errorCode?: string;
    request?: Request;
  },
) {
  const ip =
    opts.request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    opts.request?.headers.get("x-real-ip") ||
    null;
  const ipHash = ip
    ? createHash("sha256").update(ip).digest("hex").slice(0, 16)
    : null;

  await admin.from("api_request_logs").insert({
    workspace_id: opts.workspaceId,
    api_key_id: opts.apiKeyId,
    method: opts.method,
    path: opts.path,
    status_code: opts.statusCode,
    duration_ms: opts.durationMs,
    error_code: opts.errorCode ?? null,
    ip_hash: ipHash,
    user_agent: opts.request?.headers.get("user-agent")?.slice(0, 300) ?? null,
  });
}
