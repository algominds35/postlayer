import Link from "next/link";
import { redirect } from "next/navigation";
import { getPlanById, pricingPlans } from "@/config/pricing";
import { EmptyState } from "@/components/dashboard/empty-state";
import {
  CheckoutButton,
  PortalButton,
} from "@/components/dashboard/billing-actions";
import { Badge } from "@/components/ui/badge";
import { requireWorkspaceContext } from "@/lib/auth-context";
import { getUsage } from "@/lib/api/usage";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { getStripeEnv, type PaidPlanId } from "@/lib/stripe/env";

function meterPct(used: number, limit: number) {
  if (limit <= 0) return 100;
  return Math.min(100, Math.round((used / limit) * 100));
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const params = await searchParams;
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    if (ctx.reason === "not_configured") {
      redirect("/login?error=supabase_not_configured");
    }
    if (ctx.reason === "unauthenticated") redirect("/login");
    return (
      <EmptyState
        title="Workspace missing"
        description="Billing requires a workspace membership."
        badge={null}
      />
    );
  }

  const stripe = getStripeEnv();
  const plan = getPlanById(ctx.workspace.plan_id);
  const isOwner = ctx.membership.role === "owner";

  let usage = { period: "", apiRequests: 0, postsCreated: 0, mediaBytes: 0 };
  let accountCount = 0;
  let memberCount = 0;
  let subscription: {
    status: string;
    plan_id: string;
    current_period_end: string | null;
    cancel_at_period_end: boolean;
  } | null = null;
  let hasStripeCustomer = false;

  if (getSupabaseEnv().hasServiceRole) {
    const admin = createAdminClient();
    usage = await getUsage(admin, ctx.workspace.id);

    const [{ count: accounts }, { count: members }, { data: sub }, { data: cust }] =
      await Promise.all([
        admin
          .from("social_accounts")
          .select("*", { count: "exact", head: true })
          .eq("workspace_id", ctx.workspace.id)
          .eq("status", "connected"),
        admin
          .from("workspace_members")
          .select("*", { count: "exact", head: true })
          .eq("workspace_id", ctx.workspace.id),
        admin
          .from("stripe_subscriptions")
          .select(
            "status, plan_id, current_period_end, cancel_at_period_end, updated_at",
          )
          .eq("workspace_id", ctx.workspace.id)
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
        admin
          .from("stripe_customers")
          .select("stripe_customer_id")
          .eq("workspace_id", ctx.workspace.id)
          .maybeSingle(),
      ]);

    accountCount = accounts ?? 0;
    memberCount = members ?? 0;
    subscription = sub;
    hasStripeCustomer = Boolean(cust?.stripe_customer_id);
  } else {
    const [{ count: accounts }, { count: members }] = await Promise.all([
      ctx.supabase
        .from("social_accounts")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", ctx.workspace.id)
        .eq("status", "connected"),
      ctx.supabase
        .from("workspace_members")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", ctx.workspace.id),
    ]);
    accountCount = accounts ?? 0;
    memberCount = members ?? 0;
  }

  const meters = [
    {
      label: "API requests",
      used: usage.apiRequests,
      limit: plan.limits.apiRequestsPerMonth,
    },
    {
      label: "Posts",
      used: usage.postsCreated,
      limit: plan.limits.postsPerMonth,
    },
    {
      label: "Connected accounts",
      used: accountCount,
      limit: plan.limits.connectedAccounts,
    },
    {
      label: "Team members",
      used: memberCount,
      limit: plan.limits.teamMembers,
    },
  ];

  const paidPlans = pricingPlans.filter(
    (p): p is (typeof pricingPlans)[number] & { id: PaidPlanId; price: number } =>
      p.price !== null && p.price > 0 && p.id !== "enterprise",
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
            Usage and Billing
          </h1>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Plan limits are enforced server-side. Paid status only appears after
            a real Stripe subscription sync.
          </p>
        </div>
        {stripe.isConfigured && isOwner && hasStripeCustomer ? (
          <PortalButton />
        ) : null}
      </div>

      {params.checkout === "success" ? (
        <p className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm">
          Checkout completed. Subscription status updates when Stripe webhooks
          arrive — refresh shortly if the plan has not changed yet.
        </p>
      ) : null}
      {params.checkout === "canceled" ? (
        <p className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted-foreground)]">
          Checkout canceled. Your plan was not changed.
        </p>
      ) : null}

      <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
            Current plan
          </h2>
          <Badge>{plan.name}</Badge>
          {subscription ? (
            <span className="text-xs text-[var(--muted-foreground)]">
              Stripe: {subscription.status}
              {subscription.cancel_at_period_end ? " · cancels at period end" : ""}
            </span>
          ) : (
            <span className="text-xs text-[var(--muted-foreground)]">
              No Stripe subscription row
            </span>
          )}
        </div>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          {plan.priceLabel}
          {plan.price !== null && plan.price > 0 ? " / month" : ""} ·{" "}
          {plan.description}
        </p>
        {subscription?.current_period_end ? (
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            Current period ends{" "}
            {new Date(subscription.current_period_end).toLocaleString("en-GB", {
              timeZone: "Europe/Paris",
            })}{" "}
            (Europe/Paris)
          </p>
        ) : null}
      </section>

      <section className="space-y-4">
        <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
          Usage this period
        </h2>
        <p className="text-xs text-[var(--muted-foreground)]">
          Period {usage.period || "—"} (UTC month)
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {meters.map((m) => (
            <div
              key={m.label}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm text-[var(--muted-foreground)]">{m.label}</p>
                <p className="text-sm tabular-nums">
                  {m.used.toLocaleString()} / {m.limit.toLocaleString()}
                </p>
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded bg-[var(--muted)]">
                <div
                  className="h-full bg-[var(--accent)]"
                  style={{ width: `${meterPct(m.used, m.limit)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {!stripe.isConfigured ? (
        <EmptyState
          title="Configure Stripe to enable paid plans"
          description="Checkout and the Customer Portal stay offline until STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, and STRIPE_PRICE_* IDs are set. Free plan limits still apply."
          phaseNote="Live checkout is untested without Stripe Dashboard credentials. See DEPLOYMENT.md."
          badge="Stripe not configured"
        />
      ) : (
        <section className="space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
            Upgrade
          </h2>
          {!isOwner ? (
            <p className="text-sm text-[var(--muted-foreground)]">
              Only workspace owners can change billing.
            </p>
          ) : null}
          <div className="grid gap-4 md:grid-cols-2">
            {paidPlans.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-display)] text-lg tracking-tight">
                    {p.name}
                  </h3>
                  <p className="text-sm tabular-nums">{p.priceLabel}/mo</p>
                </div>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                  {p.limits.connectedAccounts} accounts ·{" "}
                  {p.limits.postsPerMonth.toLocaleString()} posts ·{" "}
                  {p.limits.apiRequestsPerMonth.toLocaleString()} API reqs
                </p>
                <div className="mt-4">
                  {ctx.workspace.plan_id === p.id ? (
                    <Badge>Current</Badge>
                  ) : (
                    <CheckoutButton
                      planId={p.id}
                      label={`Upgrade to ${p.name}`}
                      disabled={!isOwner}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="text-sm text-[var(--muted-foreground)]">
            Enterprise is custom —{" "}
            <Link href="/contact?topic=enterprise" className="text-[var(--accent)] hover:underline">
              contact sales
            </Link>
            . No unlimited tiers without cost controls.
          </p>
        </section>
      )}
    </div>
  );
}
