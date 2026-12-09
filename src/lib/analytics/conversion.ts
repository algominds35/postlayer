/**
 * Privacy-respecting conversion event stubs.
 * Never include emails, passwords, API keys, OAuth tokens, or raw request bodies.
 */

export type ConversionEventName =
  | "registration"
  | "api_key_created"
  | "first_publish";

export type ConversionEvent = {
  name: ConversionEventName;
  /** Opaque workspace id only — no PII. */
  workspaceId?: string;
  planId?: string;
  /** Opaque post id for first_publish. */
  postId?: string;
  at?: string;
};

/**
 * Fire-and-forget conversion hook. Safe to call from client or server.
 * Configure CONVERSION_WEBHOOK_URL later to deliver events; until then this is a no-op
 * (dev console only when CONVERSION_DEBUG=1).
 */
export function trackConversion(event: ConversionEvent): void {
  const payload = {
    name: event.name,
    workspaceId: event.workspaceId,
    planId: event.planId,
    postId: event.postId,
    at: event.at ?? new Date().toISOString(),
  };

  if (process.env.CONVERSION_DEBUG === "1") {
    // eslint-disable-next-line no-console
    console.info("[conversion]", payload.name, {
      workspaceId: payload.workspaceId,
      planId: payload.planId,
      postId: payload.postId,
    });
  }

  const url = process.env.CONVERSION_WEBHOOK_URL?.trim();
  if (!url) return;

  // Best-effort; never block product flows on analytics.
  void fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  }).catch(() => undefined);
}
