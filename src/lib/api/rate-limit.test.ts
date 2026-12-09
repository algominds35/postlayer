import { describe, expect, it } from "vitest";
import { perMinuteLimit } from "./rate-limit";

describe("perMinuteLimit", () => {
  it("floors free plan to at least 10 rpm", () => {
    expect(perMinuteLimit("free")).toBeGreaterThanOrEqual(10);
  });

  it("scales with higher plans", () => {
    expect(perMinuteLimit("scale")).toBeGreaterThan(perMinuteLimit("developer"));
  });
});
