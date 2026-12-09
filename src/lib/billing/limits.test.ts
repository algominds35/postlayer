import { describe, expect, it } from "vitest";
import { checkPlanLimit, limitFieldForKind } from "./limits";

describe("checkPlanLimit", () => {
  it("enforces finite API and post quotas on free", () => {
    expect(
      checkPlanLimit({ planId: "free", kind: "api_request", used: 999 }),
    ).toEqual({ ok: true });
    expect(
      checkPlanLimit({ planId: "free", kind: "api_request", used: 1000 }).ok,
    ).toBe(false);
    expect(
      checkPlanLimit({ planId: "free", kind: "post", used: 50 }).ok,
    ).toBe(false);
  });

  it("blocks connected accounts when projected over limit", () => {
    const atCap = checkPlanLimit({
      planId: "free",
      kind: "connected_account",
      used: 2,
      delta: 1,
    });
    expect(atCap.ok).toBe(false);
    if (!atCap.ok) {
      expect(atCap.code).toBe("plan_limit_connected_accounts");
    }

    expect(
      checkPlanLimit({
        planId: "free",
        kind: "connected_account",
        used: 1,
        delta: 1,
      }).ok,
    ).toBe(true);
  });

  it("enforces team member and webhook caps", () => {
    expect(
      checkPlanLimit({ planId: "developer", kind: "team_member", used: 3 }).ok,
    ).toBe(false);
    expect(
      checkPlanLimit({ planId: "growth", kind: "webhook", used: 25 }).ok,
    ).toBe(false);
    expect(
      checkPlanLimit({
        planId: "business",
        kind: "scheduled_post",
        used: 4999,
      }).ok,
    ).toBe(true);
  });

  it("never treats paid tiers as unlimited", () => {
    for (const planId of ["developer", "growth", "business", "scale", "enterprise"] as const) {
      const api = checkPlanLimit({
        planId,
        kind: "api_request",
        used: Number.MAX_SAFE_INTEGER,
      });
      expect(api.ok).toBe(false);
    }
  });

  it("maps kinds to limit fields", () => {
    expect(limitFieldForKind("api_request")).toBe("apiRequestsPerMonth");
    expect(limitFieldForKind("connected_account")).toBe("connectedAccounts");
  });
});
