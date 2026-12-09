import type { PlanId, PlanLimits } from "@/config/pricing";
import { getPlanById } from "@/config/pricing";

export type LimitKind =
  | "api_request"
  | "post"
  | "webhook"
  | "connected_account"
  | "team_member"
  | "scheduled_post";

export type LimitFailure = {
  ok: false;
  code: string;
  message: string;
};

export type LimitSuccess = { ok: true };

/**
 * Pure plan-limit check (unit-testable). Callers supply current usage counts.
 * Every plan keeps finite caps — never treat a tier as unlimited.
 */
export function checkPlanLimit(input: {
  planId: PlanId;
  kind: LimitKind;
  used: number;
  /** For account connects: how many *new* accounts are about to be added. */
  delta?: number;
}): LimitSuccess | LimitFailure {
  const plan = getPlanById(input.planId);
  const limits = plan.limits;
  const delta = input.delta ?? 1;

  switch (input.kind) {
    case "api_request":
      return gate(
        input.used >= limits.apiRequestsPerMonth,
        "plan_limit_api_requests",
        `Monthly API request limit (${limits.apiRequestsPerMonth}) reached for plan ${plan.name}.`,
      );
    case "post":
      return gate(
        input.used >= limits.postsPerMonth,
        "plan_limit_posts",
        `Monthly post limit (${limits.postsPerMonth}) reached for plan ${plan.name}.`,
      );
    case "webhook":
      return gate(
        input.used >= limits.webhooks,
        "plan_limit_webhooks",
        `Webhook limit (${limits.webhooks}) reached for plan ${plan.name}.`,
      );
    case "connected_account": {
      const projected = input.used + Math.max(0, delta);
      return gate(
        projected > limits.connectedAccounts,
        "plan_limit_connected_accounts",
        `Connected account limit (${limits.connectedAccounts}) reached for plan ${plan.name}.`,
      );
    }
    case "team_member":
      return gate(
        input.used >= limits.teamMembers,
        "plan_limit_team_members",
        `Team member limit (${limits.teamMembers}) reached for plan ${plan.name}.`,
      );
    case "scheduled_post":
      return gate(
        input.used >= limits.scheduledPosts,
        "plan_limit_scheduled_posts",
        `Scheduled post limit (${limits.scheduledPosts}) reached for plan ${plan.name}.`,
      );
    default:
      return { ok: true };
  }
}

function gate(fail: boolean, code: string, message: string): LimitSuccess | LimitFailure {
  if (fail) return { ok: false, code, message };
  return { ok: true };
}

export function limitFieldForKind(kind: LimitKind): keyof PlanLimits {
  switch (kind) {
    case "api_request":
      return "apiRequestsPerMonth";
    case "post":
      return "postsPerMonth";
    case "webhook":
      return "webhooks";
    case "connected_account":
      return "connectedAccounts";
    case "team_member":
      return "teamMembers";
    case "scheduled_post":
      return "scheduledPosts";
  }
}
