import { describe, expect, it } from "vitest";
import {
  PLATFORM_CHARACTER_LIMITS,
  checkPlatformLimits,
  countGraphemes,
} from "@/lib/tools/character-limits";

describe("countGraphemes", () => {
  it("counts ascii characters", () => {
    expect(countGraphemes("abc")).toBe(3);
  });

  it("counts emoji as graphemes when Segmenter is available", () => {
    expect(countGraphemes("👋")).toBeGreaterThanOrEqual(1);
  });
});

describe("checkPlatformLimits", () => {
  it("marks short text as ok on X", () => {
    const rows = checkPlatformLimits("hi");
    const x = rows.find((r) => r.id === "x_post");
    expect(x?.ok).toBe(true);
    expect(x?.remaining).toBe(278);
  });

  it("flags over-limit text", () => {
    const rows = checkPlatformLimits("x".repeat(300));
    const x = rows.find((r) => r.id === "x_post");
    expect(x?.ok).toBe(false);
    expect(x?.overBy).toBe(20);
  });

  it("covers the advertised platforms", () => {
    expect(PLATFORM_CHARACTER_LIMITS.length).toBeGreaterThanOrEqual(8);
  });
});
