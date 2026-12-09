import { redirect } from "next/navigation";
import { EmptyState } from "@/components/dashboard/empty-state";
import { requireWorkspaceContext } from "@/lib/auth-context";

export default async function Page() {
  const ctx = await requireWorkspaceContext();
  if (!ctx.ok) {
    if (ctx.reason === "not_configured") redirect("/login?error=supabase_not_configured");
    if (ctx.reason === "unauthenticated") redirect("/login");
    redirect("/dashboard");
  }

  const { data: logs, error } = await ctx.supabase
    .from("api_request_logs")
    .select(
      "id, method, path, status_code, duration_ms, error_code, created_at, api_key_id",
    )
    .eq("workspace_id", ctx.workspace.id)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          API Request Logs
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Method, path, status, and latency for workspace API traffic.
        </p>
      </div>

      {error ? (
        <p className="text-sm text-[var(--muted-foreground)]">
          Could not load logs ({error.message}). Apply migration 003 if tables are missing.
        </p>
      ) : !logs?.length ? (
        <EmptyState
          title="No API requests yet"
          description="Logs appear after authenticated calls to /api/v1 with a workspace API key."
          phaseNote="No simulated rows."
          badge={null}
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-[var(--border)]">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--muted)] text-[var(--muted-foreground)]">
              <tr>
                <th className="px-3 py-2 font-medium">When</th>
                <th className="px-3 py-2 font-medium">Method</th>
                <th className="px-3 py-2 font-medium">Path</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">ms</th>
                <th className="px-3 py-2 font-medium">Error</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((row) => (
                <tr key={row.id} className="border-t border-[var(--border)]">
                  <td className="whitespace-nowrap px-3 py-2 text-xs text-[var(--muted-foreground)]">
                    {new Date(row.created_at).toLocaleString()}
                  </td>
                  <td className="px-3 py-2 font-[family-name:var(--font-mono)] text-[var(--accent)]">
                    {row.method}
                  </td>
                  <td className="max-w-[280px] truncate px-3 py-2 font-[family-name:var(--font-mono)] text-xs">
                    {row.path}
                  </td>
                  <td className="px-3 py-2">{row.status_code}</td>
                  <td className="px-3 py-2">{row.duration_ms ?? "—"}</td>
                  <td className="px-3 py-2 text-xs text-[var(--muted-foreground)]">
                    {row.error_code ?? ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
