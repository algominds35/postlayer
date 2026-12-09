import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Webhooks
        </h1>
      </div>
      <EmptyState
        title="Webhooks"
        description="Subscribe to delivery and account events."
        phaseNote="Endpoint management lands with the public API."
      />
    </div>
  );
}
