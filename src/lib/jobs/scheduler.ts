import { randomUUID } from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { createAndPublish } from "@/lib/publishing/publish-post";

export type JobRow = {
  id: string;
  workspace_id: string;
  post_id: string;
  job_type: string;
  run_at: string;
  status: string;
  attempts: number;
  max_attempts: number;
  payload: {
    accountIds?: string[];
    text?: string | null;
    mediaUrls?: string[];
  };
};

/**
 * Claim and process due jobs. Safe to run from:
 * - `npm run worker:scheduler` (long-running loop)
 * - `POST /api/internal/jobs/process` (cron / Vercel cron)
 *
 * Jobs live in Postgres (`job_queue`) so restarts do not lose schedules.
 */
export async function processDueJobs(opts?: {
  limit?: number;
  workerId?: string;
}) {
  if (!getSupabaseEnv().isConfigured || !getSupabaseEnv().hasServiceRole) {
    return {
      ok: false as const,
      error: "supabase_not_configured",
      processed: 0,
    };
  }

  const admin = createAdminClient();
  const workerId = opts?.workerId ?? `worker-${randomUUID().slice(0, 8)}`;
  const limit = opts?.limit ?? 10;

  // Requeue stale locks first
  try {
    await admin.rpc("requeue_stale_jobs", { p_lock_seconds: 300 });
  } catch {
    // Migration may not be applied yet
  }

  let jobs: JobRow[] = [];

  const { data: claimed, error: claimError } = await admin.rpc("claim_due_jobs", {
    p_worker_id: workerId,
    p_limit: limit,
    p_lock_seconds: 120,
  });

  if (!claimError && claimed) {
    jobs = claimed as JobRow[];
  } else {
    // Fallback without RPC (migration not applied / local)
    const { data: pending } = await admin
      .from("job_queue")
      .select("*")
      .eq("status", "pending")
      .lte("run_at", new Date().toISOString())
      .order("run_at", { ascending: true })
      .limit(limit);

    for (const job of pending ?? []) {
      const { data: updated } = await admin
        .from("job_queue")
        .update({
          status: "processing",
          locked_at: new Date().toISOString(),
          locked_by: workerId,
          attempts: (job.attempts ?? 0) + 1,
        })
        .eq("id", job.id)
        .eq("status", "pending")
        .select("*")
        .maybeSingle();
      if (updated) jobs.push(updated as JobRow);
    }
  }

  const results: Array<{
    jobId: string;
    postId: string;
    ok: boolean;
    error?: string;
  }> = [];

  for (const job of jobs) {
    try {
      if (job.job_type !== "publish_post") {
        await admin
          .from("job_queue")
          .update({
            status: "failed",
            last_error: `unsupported_job_type:${job.job_type}`,
            completed_at: new Date().toISOString(),
          })
          .eq("id", job.id);
        results.push({
          jobId: job.id,
          postId: job.post_id,
          ok: false,
          error: "unsupported_job_type",
        });
        continue;
      }

      const { data: post } = await admin
        .from("posts")
        .select("id, status, body, media_urls, workspace_id")
        .eq("id", job.post_id)
        .maybeSingle();

      if (!post || post.status === "canceled") {
        await admin
          .from("job_queue")
          .update({
            status: "canceled",
            completed_at: new Date().toISOString(),
            last_error: post ? "post_canceled" : "post_missing",
          })
          .eq("id", job.id);
        results.push({
          jobId: job.id,
          postId: job.post_id,
          ok: false,
          error: "post_canceled_or_missing",
        });
        continue;
      }

      const accountIds =
        job.payload?.accountIds ??
        (
          await admin
            .from("post_targets")
            .select("social_account_id")
            .eq("post_id", job.post_id)
        ).data?.map((t) => t.social_account_id) ??
        [];

      const outcome = await createAndPublish(admin, {
        workspaceId: job.workspace_id,
        source: "worker",
        existingPostId: job.post_id,
        accountIds,
        text: job.payload?.text ?? post.body ?? undefined,
        mediaUrls: job.payload?.mediaUrls ?? post.media_urls ?? [],
        skipDuplicateCheck: true,
      });

      const ok = outcome.status === "published";
      await admin
        .from("job_queue")
        .update({
          status: ok ? "completed" : "failed",
          last_error: ok
            ? null
            : outcome.targets
                .map((t) => t.errorMessage)
                .filter(Boolean)
                .join("; ") || "publish_failed",
          completed_at: new Date().toISOString(),
          locked_at: null,
          locked_by: null,
        })
        .eq("id", job.id);

      results.push({
        jobId: job.id,
        postId: job.post_id,
        ok,
        error: ok ? undefined : "publish_failed",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "job_failed";
      const failPermanently = job.attempts >= job.max_attempts;
      await admin
        .from("job_queue")
        .update({
          status: failPermanently ? "failed" : "pending",
          last_error: message,
          locked_at: null,
          locked_by: null,
          run_at: failPermanently
            ? job.run_at
            : new Date(Date.now() + Math.min(job.attempts, 5) * 60_000).toISOString(),
          ...(failPermanently
            ? { completed_at: new Date().toISOString() }
            : {}),
        })
        .eq("id", job.id);

      if (failPermanently) {
        await admin
          .from("posts")
          .update({ status: "failed", error_message: message })
          .eq("id", job.post_id);
      }

      results.push({
        jobId: job.id,
        postId: job.post_id,
        ok: false,
        error: message,
      });
    }
  }

  return {
    ok: true as const,
    workerId,
    processed: results.length,
    results,
  };
}
