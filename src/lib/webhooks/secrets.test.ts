import { describe, expect, it } from "vitest";
import {
  generateWebhookSecret,
  hashWebhookSecret,
  signWebhookPayload,
} from "./secrets";

describe("webhook secrets", () => {
  it("generates hashed secrets with prefix", () => {
    const generated = generateWebhookSecret();
    expect(generated.secret.startsWith("whsec_")).toBe(true);
    expect(generated.hash).toBe(hashWebhookSecret(generated.secret));
  });

  it("signs payload with timestamp", () => {
    const sig = signWebhookPayload("whsec_test", '{"a":1}', "1700000000");
    expect(sig).toMatch(/^[a-f0-9]{64}$/);
    expect(sig).toBe(signWebhookPayload("whsec_test", '{"a":1}', "1700000000"));
    expect(sig).not.toBe(signWebhookPayload("whsec_test", '{"a":2}', "1700000000"));
  });
});
