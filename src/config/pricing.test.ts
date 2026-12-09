import { describe, expect, it } from "vitest";
import { getPlanById, pricingPlans } from "./pricing";

describe("pricing", () => {
  it("includes expected plan ladder", () => {
    expect(pricingPlans.map((p) => p.id)).toEqual([
      "free",
      "developer",
      "growth",
      "business",
      "scale",
      "enterprise",
    ]);
  });

  it("keeps finite limits on every plan", () => {
    for (const plan of pricingPlans) {
      expect(plan.limits.connectedAccounts).toBeGreaterThan(0);
      expect(plan.limits.postsPerMonth).toBeGreaterThan(0);
      expect(plan.limits.apiRequestsPerMonth).toBeGreaterThan(0);
    }
  });

  it("resolves plans by id", () => {
    expect(getPlanById("growth").price).toBe(99);
    expect(getPlanById("enterprise").price).toBeNull();
  });
});
