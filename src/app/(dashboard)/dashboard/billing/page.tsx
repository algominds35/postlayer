import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Usage and Billing
        </h1>
      </div>
      <EmptyState
        title="Usage and Billing"
        description="Plan usage meters and Stripe checkout."
        phaseNote="Stripe keys are optional until Phase 5; limits are already modeled per plan."
      />
    </div>
  );
}
