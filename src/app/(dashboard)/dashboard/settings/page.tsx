import { redirect } from "next/navigation";
import { getPlanById } from "@/config/pricing";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { WorkspaceSettingsForm } from "@/components/dashboard/workspace-settings-form";

export default async function SettingsPage() {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    if (ctx.reason === "not_configured") redirect("/login?error=supabase_not_configured");
    redirect("/login");
  }

  const plan = getPlanById(ctx.workspace.plan_id);

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Settings
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Workspace profile and plan limits. Billing changes land with Stripe later.
        </p>
      </div>

      <WorkspaceSettingsForm
        workspaceId={ctx.workspace.id}
        initialName={ctx.workspace.name}
        slug={ctx.workspace.slug}
        role={ctx.membership.role}
      />

      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="font-medium">Current plan · {plan.name}</h2>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">{plan.description}</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
          {(
            [
              ["Connected accounts", plan.limits.connectedAccounts],
              ["Posts / month", plan.limits.postsPerMonth],
              ["API requests / month", plan.limits.apiRequestsPerMonth],
              ["Scheduled posts", plan.limits.scheduledPosts],
              ["Team members", plan.limits.teamMembers],
              ["Media storage (MB)", plan.limits.mediaStorageMb],
              ["Webhooks", plan.limits.webhooks],
            ] as const
          ).map(([label, value]) => (
            <div key={label}>
              <dt className="text-[var(--muted-foreground)]">{label}</dt>
              <dd className="font-medium">{value.toLocaleString()}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="rounded-lg border border-[var(--border)] p-6 text-sm text-[var(--muted-foreground)]">
        <p>
          Signed in as <span className="text-[var(--foreground)]">{ctx.user.email}</span>
          {" · "}
          Role <span className="text-[var(--foreground)]">{ctx.membership.role}</span>
        </p>
      </div>
    </div>
  );
}
