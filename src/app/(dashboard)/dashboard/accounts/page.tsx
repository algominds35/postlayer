import { EmptyState } from "@/components/dashboard/empty-state";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Connected Accounts
        </h1>
      </div>
      <EmptyState
        title="Connected Accounts"
        description="No social accounts are connected yet. Meta Instagram and Facebook OAuth arrive in Phase 2."
        phaseNote="Connect flow requires META_APP_ID / META_APP_SECRET and will never report fake success."
      />
    </div>
  );
}
