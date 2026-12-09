import type { SupabaseClient } from "@supabase/supabase-js";
import type { PlanId } from "@/config/pricing";
import { getPlanById } from "@/config/pricing";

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
  kind: "api_request" | "post" | "webhook",
  webhookCount?: number,
) {
  const plan = getPlanById(planId);
  const usage = await getUsage(admin, workspaceId);

  if (kind === "api_request" && usage.apiRequests >= plan.limits.apiRequestsPerMonth) {
    return {
      ok: false as const,
      code: "plan_limit_api_requests",
      message: `Monthly API request limit (${plan.limits.apiRequestsPerMonth}) reached for plan ${plan.name}.`,
    };
  }

  if (kind === "post" && usage.postsCreated >= plan.limits.postsPerMonth) {
    return {
      ok: false as const,
      code: "plan_limit_posts",
      message: `Monthly post limit (${plan.limits.postsPerMonth}) reached for plan ${plan.name}.`,
    };
  }

  if (
    kind === "webhook" &&
    typeof webhookCount === "number" &&
    webhookCount >= plan.limits.webhooks
  ) {
    return {
      ok: false as const,
      code: "plan_limit_webhooks",
      message: `Webhook limit (${plan.limits.webhooks}) reached for plan ${plan.name}.`,
    };
  }

  return { ok: true as const };
}
