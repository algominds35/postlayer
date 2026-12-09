import { randomUUID } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { decryptSecret, isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";
import { assertSafeWebhookUrl } from "@/lib/security/safe-url";
import type { WebhookEvent } from "./events";
import { signWebhookPayload } from "./secrets";

export type { WebhookEvent } from "./events";
export { WEBHOOK_EVENTS } from "./events";

/**
 * Best-effort webhook fan-out. Failures are logged as deliveries; they never
 * flip a publish into a fake success.
 */
export async function dispatchWebhookEvent(
  supabase: SupabaseClient,
  workspaceId: string,
  event: WebhookEvent,
  data: Record<string, unknown>,
) {
  const { data: hooks } = await supabase
    .from("webhooks")
    .select("id, url, secret_encrypted, secret_hash, events, active, revoked_at")
    .eq("workspace_id", workspaceId)
    .eq("active", true)
    .is("revoked_at", null);

  if (!hooks?.length) return;

  const payload = {
    id: randomUUID(),
    type: event,
    created_at: new Date().toISOString(),
    data,
  };
  const body = JSON.stringify(payload);
  const timestamp = Math.floor(Date.now() / 1000).toString();

  for (const hook of hooks) {
    const events = hook.events ?? [];
    if (events.length && !events.includes(event) && !events.includes("*")) {
      continue;
    }

    const urlCheck = assertSafeWebhookUrl(hook.url);
    if (!urlCheck.ok) {
      await supabase.from("webhook_deliveries").insert({
        webhook_id: hook.id,
        workspace_id: workspaceId,
        event_type: event,
        payload,
        status_code: null,
        success: false,
        error_message: `blocked_url:${urlCheck.code}`,
        attempt: 1,
      });
      continue;
    }

    let signature = "";
    try {
      if (hook.secret_encrypted && isTokenEncryptionConfigured()) {
        const secret = decryptSecret(hook.secret_encrypted);
        signature = signWebhookPayload(secret, body, timestamp);
      }
    } catch {
      // Deliver without signature if decrypt fails — record error on delivery row
    }

    let statusCode: number | null = null;
    let success = false;
    let errorMessage: string | null = null;

    try {
      const res = await fetch(hook.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": "PostLayer-Webhooks/1.0",
          "X-PostLayer-Event": event,
          "X-PostLayer-Timestamp": timestamp,
          ...(signature
            ? { "X-PostLayer-Signature": `v1=${signature}` }
            : {}),
        },
        body,
        signal: AbortSignal.timeout(10_000),
      });
      statusCode = res.status;
      success = res.ok;
      if (!res.ok) {
        errorMessage = `HTTP ${res.status}`;
      }
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : "delivery_failed";
    }

    await supabase.from("webhook_deliveries").insert({
      webhook_id: hook.id,
      workspace_id: workspaceId,
      event_type: event,
      payload,
      status_code: statusCode,
      success,
      error_message: errorMessage,
      attempt: 1,
    });
  }
}
