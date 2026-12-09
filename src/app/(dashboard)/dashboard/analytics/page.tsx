import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Analytics
        </h1>
      </div>
      <EmptyState
        title="Analytics"
        description="Aggregate reach and engagement once providers return metrics."
        phaseNote="No fake charts or sample stats."
      />
    </div>
  );
}
