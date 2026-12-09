import { describe, expect, it } from "vitest";
import { buildUtmUrl } from "@/lib/tools/utm";

describe("buildUtmUrl", () => {
  it("builds a campaign URL", () => {
    const result = buildUtmUrl({
      url: "https://example.com/path",
      source: "instagram",
      medium: "social",
      campaign: "launch",
      content: "a",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.href).toContain("utm_source=instagram");
      expect(result.href).toContain("utm_medium=social");
      expect(result.href).toContain("utm_campaign=launch");
      expect(result.href).toContain("utm_content=a");
    }
  });

  it("requires a valid URL", () => {
    const result = buildUtmUrl({
      url: "not-a-url",
      source: "x",
      medium: "y",
      campaign: "z",
    });
    expect(result.ok).toBe(false);
  });
});
