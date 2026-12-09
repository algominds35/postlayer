import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Media Library
        </h1>
      </div>
      <EmptyState
        title="Media Library"
        description="Uploaded assets for posts will live here via S3-compatible storage."
        phaseNote="Configure S3_* env vars before enabling uploads."
      />
    </div>
  );
}
