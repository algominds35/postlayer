import { redirect } from "next/navigation";
import { CancelPostButton } from "@/components/dashboard/cancel-post-button";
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
      "id, body, scheduled_at, created_at, post_targets(social_account_id, status)",
    )
    .eq("workspace_id", ctx.workspace.id)
    .eq("status", "scheduled")
    .order("scheduled_at", { ascending: true })
    .limit(100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Scheduled Posts
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Durable jobs in Postgres. Run{" "}
          <code className="font-[family-name:var(--font-mono)] text-xs">
            npm run worker:scheduler
          </code>{" "}
          or cron{" "}
          <code className="font-[family-name:var(--font-mono)] text-xs">
            /api/internal/jobs/process
          </code>
          .
        </p>
      </div>

      {error ? (
        <p className="text-sm text-[var(--muted-foreground)]">
          Could not load scheduled posts ({error.message}).
        </p>
      ) : !posts?.length ? (
        <EmptyState
          title="No scheduled posts"
          description="Queue a future publish from Create Post or POST /api/v1/posts with scheduledAt."
          phaseNote="Empty until a real schedule is created — no placeholders."
          badge={null}
        />
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
          {posts.map((post) => (
            <li
              key={post.id}
              className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm">
                  {post.body?.trim() || "(no caption)"}
                </p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {post.scheduled_at
                    ? new Date(post.scheduled_at).toLocaleString()
                    : "—"}{" "}
                  · {post.post_targets?.length ?? 0} target(s) · {post.id}
                </p>
              </div>
              <CancelPostButton postId={post.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
