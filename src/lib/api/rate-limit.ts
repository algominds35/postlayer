import type { SupabaseClient } from "@supabase/supabase-js";
import type { PlanId } from "@/config/pricing";
import { getPlanById } from "@/config/pricing";

/** Per-minute request caps derived from monthly plan limits (spread roughly). */
export function perMinuteLimit(planId: PlanId) {
  const monthly = getPlanById(planId).limits.apiRequestsPerMonth;
  // ~ monthly / (30 days * 24h * 60m), with a floor for free tier DX
  return Math.max(10, Math.ceil(monthly / (30 * 24 * 60)));
}

export type RateLimitResult =
  | { ok: true; limit: number; remaining: number; resetAt: string }
  | {
      ok: false;
      limit: number;
      remaining: 0;
      resetAt: string;
      retryAfterSeconds: number;
    };

/**
 * DB-backed fixed-window rate limiter. Survives process restarts.
 * Uses service-role client (bypasses RLS).
 */
export async function checkRateLimit(
  admin: SupabaseClient,
  opts: {
    workspaceId: string;
    apiKeyId: string;
    planId: PlanId;
    windowSeconds?: number;
  },
): Promise<RateLimitResult> {
  const windowSeconds = opts.windowSeconds ?? 60;
  const limit = perMinuteLimit(opts.planId);
  const now = new Date();
  const windowStartMs =
    Math.floor(now.getTime() / (windowSeconds * 1000)) * windowSeconds * 1000;
  const windowStart = new Date(windowStartMs).toISOString();
  const resetAt = new Date(windowStartMs + windowSeconds * 1000).toISOString();
  const bucketKey = `api_key:${opts.apiKeyId}:m`;

  const { data: existing } = await admin
    .from("rate_limit_buckets")
    .select("id, request_count")
    .eq("workspace_id", opts.workspaceId)
    .eq("bucket_key", bucketKey)
    .eq("window_start", windowStart)
    .maybeSingle();

  if (!existing) {
    const { error } = await admin.from("rate_limit_buckets").insert({
      workspace_id: opts.workspaceId,
      api_key_id: opts.apiKeyId,
      bucket_key: bucketKey,
      window_start: windowStart,
      window_seconds: windowSeconds,
      request_count: 1,
    });
    if (error) {
      // Race on unique constraint — fall through to update
      const { data: raced } = await admin
        .from("rate_limit_buckets")
        .select("id, request_count")
        .eq("workspace_id", opts.workspaceId)
        .eq("bucket_key", bucketKey)
        .eq("window_start", windowStart)
        .maybeSingle();
      if (raced) {
        return bump(admin, raced.id, raced.request_count, limit, resetAt, windowSeconds);
      }
      // If insert failed for another reason, allow request but remaining unknown
      return { ok: true, limit, remaining: limit - 1, resetAt };
    }
    return { ok: true, limit, remaining: limit - 1, resetAt };
  }

  return bump(admin, existing.id, existing.request_count, limit, resetAt, windowSeconds);
}

async function bump(
  admin: SupabaseClient,
  id: string,
  current: number,
  limit: number,
  resetAt: string,
  windowSeconds: number,
): Promise<RateLimitResult> {
  if (current >= limit) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((new Date(resetAt).getTime() - Date.now()) / 1000),
    );
    return {
      ok: false,
      limit,
      remaining: 0,
      resetAt,
      retryAfterSeconds: retryAfterSeconds || windowSeconds,
    };
  }

  await admin
    .from("rate_limit_buckets")
    .update({ request_count: current + 1 })
    .eq("id", id);

  return {
    ok: true,
    limit,
    remaining: Math.max(0, limit - current - 1),
    resetAt,
  };
}
