import type { SupabaseClient } from "@supabase/supabase-js";
import type { PlanId } from "@/config/pricing";
import {
  checkPlanLimit,
  type LimitKind,
} from "@/lib/billing/limits";

export function currentPeriodUtc() {
  const d = new Date();
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export async function incrementUsage(
  admin: SupabaseClient,
  workspaceId: string,
  delta: {
    apiRequests?: number;
    postsCreated?: number;
    mediaBytes?: number;
  },
) {
  const { error } = await admin.rpc("increment_usage", {
    p_workspace_id: workspaceId,
    p_api_requests: delta.apiRequests ?? 0,
    p_posts_created: delta.postsCreated ?? 0,
    p_media_bytes: delta.mediaBytes ?? 0,
  });
  if (error) {
    // Fallback upsert if RPC unavailable (migration not applied yet)
    const period = currentPeriodUtc();
    const { data } = await admin
      .from("usage_counters")
      .select("id, api_requests, posts_created, media_bytes")
      .eq("workspace_id", workspaceId)
      .eq("period_yyyy_mm", period)
      .maybeSingle();

    if (data) {
      await admin
        .from("usage_counters")
        .update({
          api_requests: data.api_requests + (delta.apiRequests ?? 0),
          posts_created: data.posts_created + (delta.postsCreated ?? 0),
          media_bytes: Number(data.media_bytes) + (delta.mediaBytes ?? 0),
          updated_at: new Date().toISOString(),
        })
        .eq("id", data.id);
    } else {
      await admin.from("usage_counters").insert({
        workspace_id: workspaceId,
        period_yyyy_mm: period,
        api_requests: delta.apiRequests ?? 0,
        posts_created: delta.postsCreated ?? 0,
        media_bytes: delta.mediaBytes ?? 0,
      });
    }
  }
}

export async function getUsage(
  admin: SupabaseClient,
  workspaceId: string,
  period = currentPeriodUtc(),
) {
  const { data } = await admin
    .from("usage_counters")
    .select("api_requests, posts_created, media_bytes, period_yyyy_mm")
    .eq("workspace_id", workspaceId)
    .eq("period_yyyy_mm", period)
    .maybeSingle();

  return {
    period,
    apiRequests: data?.api_requests ?? 0,
    postsCreated: data?.posts_created ?? 0,
    mediaBytes: Number(data?.media_bytes ?? 0),
  };
}

export async function assertWithinPlanLimits(
  admin: SupabaseClient,
  workspaceId: string,
  planId: PlanId,
  kind: LimitKind,
  opts?: { count?: number; delta?: number },
) {
  const usage = await getUsage(admin, workspaceId);

  let used = 0;
  if (kind === "api_request") used = usage.apiRequests;
  else if (kind === "post") used = usage.postsCreated;
  else if (kind === "webhook" || kind === "connected_account" || kind === "team_member" || kind === "scheduled_post") {
    used = opts?.count ?? 0;
  }

  return checkPlanLimit({
    planId,
    kind,
    used,
    delta: opts?.delta,
  });
}
