import Link from "next/link";
import { redirect } from "next/navigation";
import {
  AccountSelectForm,
  type SelectableAccount,
} from "@/components/dashboard/account-select-form";
import { buttonVariants } from "@/components/ui/button";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export default async function AccountSelectPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const { session: sessionId } = await searchParams;
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    if (ctx.reason === "not_configured") redirect("/login?error=supabase_not_configured");
    redirect("/login");
  }

  if (!sessionId) {
    redirect("/dashboard/accounts?error=Missing%20connect%20session");
  }

  const { data: session, error } = await ctx.supabase
    .from("meta_connect_sessions")
    .select("id, provider, candidates, expires_at, consumed_at")
    .eq("id", sessionId)
    .eq("user_id", ctx.user.id)
    .eq("workspace_id", ctx.workspace.id)
    .maybeSingle();

  if (error || !session || session.consumed_at) {
    redirect("/dashboard/accounts?error=Connect%20session%20not%20found%20or%20already%20used");
  }

  if (new Date(session.expires_at).getTime() < Date.now()) {
    redirect("/dashboard/accounts?error=Connect%20session%20expired");
  }

  const accounts: SelectableAccount[] = (
    (session.candidates ?? []) as Array<{
      externalAccountId: string;
      displayName: string;
      pageName: string;
      avatarUrl: string | null;
    }>
  ).map((c) => ({
    externalAccountId: c.externalAccountId,
    displayName: c.displayName,
    pageName: c.pageName,
    avatarUrl: c.avatarUrl,
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
            Select accounts
          </h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Finish connecting after a successful Meta OAuth exchange.
          </p>
        </div>
        <Link
          href="/dashboard/accounts"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Cancel
        </Link>
      </div>
      <AccountSelectForm
        sessionId={session.id}
        provider={session.provider}
        accounts={accounts}
      />
    </div>
  );
}
