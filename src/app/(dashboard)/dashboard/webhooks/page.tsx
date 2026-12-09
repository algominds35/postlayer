import { redirect } from "next/navigation";
import {
  WebhooksPanel,
  type WebhookRow,
} from "@/components/dashboard/webhooks-panel";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";

export default async function Page() {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    if (ctx.reason === "not_configured") redirect("/login?error=supabase_not_configured");
    if (ctx.reason === "unauthenticated") redirect("/login");
    redirect("/dashboard");
  }

  let webhooks: WebhookRow[] = [];
  try {
    const { data } = await ctx.supabase
      .from("webhooks")
      .select(
        "id, url, events, active, description, secret_prefix, secret_last_four, created_at, revoked_at",
      )
      .eq("workspace_id", ctx.workspace.id)
      .order("created_at", { ascending: false });
    webhooks = (data ?? []) as WebhookRow[];
  } catch {
    webhooks = [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Webhooks
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Subscribe to delivery and account events. Secrets are encrypted at rest and shown once.
        </p>
      </div>

      {!isTokenEncryptionConfigured() && (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted-foreground)]">
          Set TOKEN_ENCRYPTION_KEY before creating webhooks.
        </div>
      )}

      <WebhooksPanel initialWebhooks={webhooks} />
    </div>
  );
}
