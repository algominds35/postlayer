import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          API Playground
        </h1>
      </div>
      <EmptyState
        title="API Playground"
        description="Try authenticated requests against the versioned REST API."
        phaseNote="Interactive calls unlock when /v1 endpoints ship in Phase 3."
      />
    </div>
  );
}
