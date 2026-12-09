import { redirect } from "next/navigation";
import { CreatePostForm } from "@/components/dashboard/create-post-form";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { getMetaEnv, metaConfigErrorMessage } from "@/lib/meta/env";
import { listWorkspaceAccounts, toPublicAccount } from "@/lib/social/accounts";

export default async function CreatePostPage() {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    if (ctx.reason === "not_configured") redirect("/login?error=supabase_not_configured");
    if (ctx.reason === "unauthenticated") redirect("/login");
    redirect("/dashboard");
  }

  let accounts = [] as ReturnType<typeof toPublicAccount>[];
  try {
    accounts = (await listWorkspaceAccounts(ctx.supabase, ctx.workspace.id)).map(
      toPublicAccount,
    );
  } catch {
    accounts = [];
  }

  const metaConfigured = getMetaEnv().isConfigured;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Create Post
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Publish through connected Instagram or Facebook accounts using real Graph API calls.
        </p>
      </div>

      {!metaConfigured && (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted-foreground)]">
          {metaConfigErrorMessage()}
        </div>
      )}

      <CreatePostForm accounts={accounts} />
    </div>
  );
}
