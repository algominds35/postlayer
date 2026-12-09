import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Scheduled Posts
        </h1>
      </div>
      <EmptyState
        title="Scheduled Posts"
        description="Queued posts waiting for the job worker will list here."
        phaseNote="Requires durable jobs (Phase 2–3) and real account connections."
      />
    </div>
  );
}
