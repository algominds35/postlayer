import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Create Post
        </h1>
      </div>
      <EmptyState
        title="Create Post"
        description="Composer UI will publish through connected accounts once providers are live."
        phaseNote="Publishing is blocked until a real connected account exists."
      />
    </div>
  );
}
