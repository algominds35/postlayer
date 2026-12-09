import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Team Members
        </h1>
      </div>
      <EmptyState
        title="Team Members"
        description="Invite teammates to this workspace with roles."
        phaseNote="Memberships exist in the schema; invite UX follows shortly."
      />
    </div>
  );
}
