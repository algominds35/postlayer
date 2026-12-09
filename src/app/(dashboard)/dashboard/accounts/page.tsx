import { redirect } from "next/navigation";
import { AccountsPanel } from "@/components/dashboard/accounts-panel";
import { PLATFORMS } from "@/config/platforms";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { isTokenEncryptionConfigured } from "@/lib/crypto/token-encryption";
import { getMetaEnv } from "@/lib/meta/env";
import { listWorkspaceAccounts, toPublicAccount } from "@/lib/social/accounts";

export default async function AccountsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; notice?: string }>;
}) {
  const params = await searchParams;
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    if (ctx.reason === "not_configured") redirect("/login?error=supabase_not_configured");
    if (ctx.reason === "unauthenticated") redirect("/login");
    redirect("/dashboard");
  }

  let accounts = [] as ReturnType<typeof toPublicAccount>[];
  let loadError: string | undefined;

  try {
    const rows = await listWorkspaceAccounts(ctx.supabase, ctx.workspace.id);
    accounts = rows.map(toPublicAccount);
  } catch (err) {
    loadError =
      err instanceof Error
        ? err.message
        : "Could not load accounts. Apply migration 002_phase2_meta.sql if tables are missing.";
  }

  const notice =
    params.notice === "connected"
      ? "Accounts connected successfully."
      : params.notice;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Connected Accounts
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Real Meta OAuth only. Other networks are marked coming soon.
        </p>
      </div>
      <AccountsPanel
        platforms={PLATFORMS}
        accounts={accounts}
        metaConfigured={getMetaEnv().isConfigured}
        encryptionConfigured={isTokenEncryptionConfigured()}
        error={params.error || loadError}
        notice={notice}
      />
    </div>
  );
}
