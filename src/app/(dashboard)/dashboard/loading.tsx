export default function DashboardLoading() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 animate-pulse rounded-md bg-[var(--muted)]" />
      <div className="h-40 animate-pulse rounded-lg bg-[var(--muted)]" />
    </div>
  );
}
