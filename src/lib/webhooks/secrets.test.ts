import { describe, expect, it } from "vitest";
import {
  generateWebhookSecret,
  hashWebhookSecret,
  signWebhookPayload,
  verifyWebhookSignature,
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

  it("verifies signatures with timing-safe compare", () => {
    const ts = Math.floor(Date.now() / 1000).toString();
    const body = '{"type":"post.published"}';
    const sig = signWebhookPayload("whsec_test", body, ts);
    expect(verifyWebhookSignature("whsec_test", body, ts, `v1=${sig}`)).toBe(true);
    expect(verifyWebhookSignature("whsec_test", body, ts, `v1=${"0".repeat(64)}`)).toBe(
      false,
    );
    expect(verifyWebhookSignature("whsec_test", body, "1", `v1=${sig}`)).toBe(false);
  });
});
