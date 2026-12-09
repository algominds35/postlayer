import type { SupabaseClient } from "@supabase/supabase-js";
import { redactValue } from "./redact";

export type AuditAction =
  | "oauth.start"
  | "oauth.callback"
  | "oauth.select"
  | "account.disconnect"
  | "account.reconnect"
  | "api_key.create"
  | "api_key.revoke"
  | "webhook.create"
  | "webhook.revoke"
  | "meta.deauthorize"
  | "meta.data_deletion"
  | "publish.create"
  | "publish.schedule"
  | "publish.cancel";

/**
 * Best-effort workspace audit trail. Failures are swallowed so audit never
 * blocks the primary request path. Details are redacted before insert.
 */
export async function writeAuditEvent(
  supabase: SupabaseClient,
  input: {
    workspaceId: string | null;
    actorUserId?: string | null;
    action: AuditAction;
    resourceType?: string | null;
    resourceId?: string | null;
    details?: Record<string, unknown> | null;
  },
) {
  try {
    const { error } = await supabase.from("audit_events").insert({
      workspace_id: input.workspaceId,
      actor_user_id: input.actorUserId ?? null,
      action: input.action,
      resource_type: input.resourceType ?? null,
      resource_id: input.resourceId ?? null,
      details: input.details ? redactValue(input.details) : {},
    });
    void error; // Table may be missing until migration 004; never throw.
  } catch {
    // Network / client failures must not block the primary request path.
  }
}
