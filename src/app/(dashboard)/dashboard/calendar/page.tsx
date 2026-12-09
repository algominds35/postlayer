import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Publishing Calendar
        </h1>
      </div>
      <EmptyState
        title="Publishing Calendar"
        description="A calendar of scheduled posts will appear here after scheduling ships."
        phaseNote="No placeholder events — the schedule table is empty by design."
      />
    </div>
  );
}
