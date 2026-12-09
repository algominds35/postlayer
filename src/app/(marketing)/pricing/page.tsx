import Link from "next/link";
import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";
import { pricingPlans } from "@/config/pricing";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = createMetadata({
  title: "Pricing",
  description:
    "Transparent plans with configurable limits — Free through Enterprise. Never unlimited without controls.",
  path: "/pricing",
});

export default function PricingPage() {
  return (
    <PageShell
      eyebrow="Pricing"
      title="Plans with real limits"
      description="Every plan has configurable caps for accounts, posts, API requests, storage, and seats. Scale when you need to — no fake unlimited."
    >
      <div className="grid gap-4 lg:grid-cols-3">
        {pricingPlans.map((plan) => (
          <div
            key={plan.id}
            className={cn(
              "flex flex-col rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6",
              plan.highlighted && "border-[var(--accent)] shadow-[0_0_0_1px_var(--accent)]",
            )}
          >
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
                {plan.name}
              </h2>
              {plan.highlighted ? (
                <span className="text-xs font-medium text-[var(--accent)]">Popular</span>
              ) : null}
            </div>
            <p className="mt-3 flex items-end gap-1">
              <span className="font-[family-name:var(--font-display)] text-4xl tracking-tight">
                {plan.priceLabel}
              </span>
              {plan.price !== null ? (
                <span className="pb-1 text-sm text-[var(--muted-foreground)]">/ month</span>
              ) : null}
            </p>
            <p className="mt-3 text-sm text-[var(--muted-foreground)]">{plan.description}</p>
            <ul className="mt-6 flex-1 space-y-2 text-sm text-[var(--muted-foreground)]">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <span className="text-[var(--accent)]">/</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted-foreground)]">
              <div>
                <dt>Accounts</dt>
                <dd className="font-medium text-[var(--foreground)]">
                  {plan.limits.connectedAccounts.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt>Posts / mo</dt>
                <dd className="font-medium text-[var(--foreground)]">
                  {plan.limits.postsPerMonth.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt>API req / mo</dt>
                <dd className="font-medium text-[var(--foreground)]">
                  {plan.limits.apiRequestsPerMonth.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt>Seats</dt>
                <dd className="font-medium text-[var(--foreground)]">
                  {plan.limits.teamMembers.toLocaleString()}
                </dd>
              </div>
            </dl>
            <Link
              href={plan.ctaHref}
              className={cn(
                buttonVariants({
                  variant: plan.highlighted ? "accent" : "outline",
                }),
                "mt-6 w-full",
              )}
            >
              {plan.cta}
            </Link>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
