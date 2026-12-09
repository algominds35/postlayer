import { describe, expect, it } from "vitest";
import { generateApiKey, hashApiKey, maskApiKey } from "./api-keys";

describe("api-keys", () => {
  it("generates a prefixed key with stable hash", () => {
    const generated = generateApiKey();
    expect(generated.key.startsWith("pl_live_")).toBe(true);
    expect(generated.hash).toBe(hashApiKey(generated.key));
    expect(generated.prefix).toHaveLength(12);
    expect(generated.lastFour).toHaveLength(4);
  });

  it("masks keys for display", () => {
    expect(maskApiKey("pl_live_abcd", "wxyz")).toContain("••••");
    expect(maskApiKey("pl_live_abcd", "wxyz").endsWith("wxyz")).toBe(true);
  });
});
