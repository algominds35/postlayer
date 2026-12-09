import { describe, expect, it } from "vitest";
import { docSections, getDocSection, searchDocs } from "./content";

describe("docs content", () => {
  it("has required Phase 3 sections", () => {
    const slugs = docSections.map((s) => s.slug);
    for (const required of [
      "quickstart",
      "authentication",
      "errors",
      "webhooks",
      "platform-limits",
      "account-connection",
      "scheduling",
      "mcp",
      "examples",
    ]) {
      expect(slugs).toContain(required);
    }
  });

  it("searches by keyword", () => {
    expect(searchDocs("idempotency").length).toBeGreaterThan(0);
    expect(getDocSection("quickstart")?.title).toMatch(/Quickstart/i);
  });
});
