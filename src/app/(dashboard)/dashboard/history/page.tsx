import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Post History
        </h1>
      </div>
      <EmptyState
        title="Post History"
        description="Published and failed posts will show delivery status per target account."
        phaseNote="History stays empty until the first real publish."
      />
    </div>
  );
}
