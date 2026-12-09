import { describe, expect, it } from "vitest";
import {
  EXAMPLE_PUBLISH_PAYLOAD,
  parseAndValidatePublishJson,
  validatePublishPayload,
} from "@/lib/tools/payload-validator";

describe("validatePublishPayload", () => {
  it("accepts the example payload", () => {
    const result = validatePublishPayload(EXAMPLE_PUBLISH_PAYLOAD);
    expect(result.ok).toBe(true);
  });

  it("rejects invalid uuid accounts", () => {
    const result = validatePublishPayload({
      socialAccountIds: ["nope"],
      text: "hi",
    });
    expect(result.ok).toBe(false);
  });

  it("parses JSON strings", () => {
    const result = parseAndValidatePublishJson("{");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.issues[0]?.message).toMatch(/json/i);
    }
  });
});
