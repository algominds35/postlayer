import { describe, expect, it } from "vitest";
import {
  normalizeWaitlistEmail,
  waitlistBodySchema,
} from "@/lib/waitlist";

describe("waitlistBodySchema", () => {
  it("accepts a valid email", () => {
    const parsed = waitlistBodySchema.safeParse({
      email: " Dev@Example.com ",
      company: "Acme",
      useCase: "n8n automation",
      source: "waitlist",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.email).toBe("Dev@Example.com");
      expect(normalizeWaitlistEmail(parsed.data.email)).toBe("dev@example.com");
    }
  });

  it("rejects invalid email", () => {
    const parsed = waitlistBodySchema.safeParse({ email: "not-an-email" });
    expect(parsed.success).toBe(false);
  });
});
