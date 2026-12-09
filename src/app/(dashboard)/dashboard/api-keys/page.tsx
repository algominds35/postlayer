import { redirect } from "next/navigation";
import { ApiKeysPanel } from "@/components/dashboard/api-keys-panel";
import { requireWorkspaceContext } from "@/lib/auth-context";

export default async function ApiKeysPage() {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    if (ctx.reason === "not_configured") redirect("/login?error=supabase_not_configured");
    redirect("/login");
  }

  const { data, error } = await ctx.supabase
    .from("api_keys")
    .select(
      "id, name, key_prefix, key_last_four, created_at, last_used_at, revoked_at",
    )
    .eq("workspace_id", ctx.workspace.id)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="max-w-2xl">
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          API Keys
        </h1>
        <p className="mt-4 text-sm text-[var(--danger)]">
          Could not load keys: {error.message}. Ensure the Phase 1 migration has
          been applied to your Supabase project.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          API Keys
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Create and revoke workspace API keys. Secrets are hashed with SHA-256
          and never stored in plaintext.
        </p>
      </div>
      <ApiKeysPanel initialKeys={data ?? []} />
    </div>
  );
}
