import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          API Request Logs
        </h1>
      </div>
      <EmptyState
        title="API Request Logs"
        description="Request method, path, status, and latency for workspace API traffic."
        phaseNote="Logging pipeline is schema-ready; no simulated rows."
      />
    </div>
  );
}
