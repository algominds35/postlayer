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

  const { data: posts, error } = await ctx.supabase
    .from("posts")
    .select(
      "id, status, body, published_at, error_message, created_at, source, post_targets(id, status, external_post_id, permalink, error_message, social_account_id)",
    )
    .eq("workspace_id", ctx.workspace.id)
    .in("status", ["published", "failed", "canceled", "publishing"])
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Post History
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Published and failed posts with per-target delivery status.
        </p>
      </div>

      {error ? (
        <p className="text-sm text-[var(--muted-foreground)]">
          Could not load history ({error.message}).
        </p>
      ) : !posts?.length ? (
        <EmptyState
          title="No post history"
          description="History stays empty until the first real publish attempt."
          phaseNote="No simulated analytics or delivery rows."
          badge={null}
        />
      ) : (
        <ul className="space-y-3">
          {posts.map((post) => (
            <li
              key={post.id}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-medium capitalize">{post.status}</p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {post.published_at
                    ? new Date(post.published_at).toLocaleString()
                    : new Date(post.created_at).toLocaleString()}{" "}
                  · {post.source}
                </p>
              </div>
              <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                {post.body?.trim() || "(no caption)"}
              </p>
              {post.error_message && (
                <p className="mt-2 text-xs text-red-600 dark:text-red-400">
                  {post.error_message}
                </p>
              )}
              <ul className="mt-3 space-y-1 text-xs text-[var(--muted-foreground)]">
                {(post.post_targets ?? []).map((t) => (
                  <li key={t.id}>
                    {t.status}
                    {t.external_post_id ? ` · ${t.external_post_id}` : ""}
                    {t.permalink ? ` · ${t.permalink}` : ""}
                    {t.error_message ? ` · ${t.error_message}` : ""}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
