import Link from "next/link";
import { redirect } from "next/navigation";
import { getPlanById } from "@/config/pricing";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default async function DashboardOverviewPage() {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    if (ctx.reason === "not_configured") redirect("/login?error=supabase_not_configured");
    if (ctx.reason === "unauthenticated") redirect("/login");
    return (
      <div className="max-w-2xl">
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Workspace missing
        </h1>
        <p className="mt-3 text-sm text-[var(--muted-foreground)]">
          Your user exists but no workspace membership was found. Re-run the
          Phase 1 SQL migration so the signup trigger creates a workspace, or
          contact support.
        </p>
      </div>
    );
  }

  const plan = getPlanById(ctx.workspace.plan_id);
  const { count: keyCount } = await ctx.supabase
    .from("api_keys")
    .select("*", { count: "exact", head: true })
    .eq("workspace_id", ctx.workspace.id)
    .is("revoked_at", null);

  const { count: accountCount } = await ctx.supabase
    .from("social_accounts")
    .select("*", { count: "exact", head: true })
    .eq("workspace_id", ctx.workspace.id)
    .eq("status", "connected");

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Overview
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Workspace <span className="text-[var(--foreground)]">{ctx.workspace.name}</span>
          {" · "}
          Plan <span className="text-[var(--foreground)]">{plan.name}</span>
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            label: "Connected accounts",
            value: accountCount ?? 0,
            hint: `Limit ${plan.limits.connectedAccounts}`,
          },
          {
            label: "Active API keys",
            value: keyCount ?? 0,
            hint: "Hashed at rest",
          },
          {
            label: "Posts this month",
            value: 0,
            hint: `Limit ${plan.limits.postsPerMonth.toLocaleString()}`,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
          >
            <p className="text-sm text-[var(--muted-foreground)]">{stat.label}</p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-3xl tracking-tight">
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
          Next steps
        </h2>
        <ul className="mt-4 space-y-3 text-sm text-[var(--muted-foreground)]">
          <li>
            Create an API key under{" "}
            <Link href="/dashboard/api-keys" className="text-[var(--accent)] hover:underline">
              API Keys
            </Link>
            .
          </li>
          <li>
            Connect Instagram or Facebook under{" "}
            <Link href="/dashboard/accounts" className="text-[var(--accent)] hover:underline">
              Connected Accounts
            </Link>{" "}
            (real Meta OAuth — never simulated).
          </li>
          <li>
            Review plan limits in{" "}
            <Link href="/dashboard/settings" className="text-[var(--accent)] hover:underline">
              Settings
            </Link>
            .
          </li>
        </ul>
        <Link
          href="/dashboard/api-keys"
          className={cn(buttonVariants({ variant: "accent" }), "mt-6 inline-flex")}
        >
          Manage API keys
        </Link>
      </div>
    </div>
  );
}
