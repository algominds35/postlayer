import { createHmac } from "crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyStripeWebhookSignature } from "./webhook";

function sign(payload: string, secret: string, timestamp: number) {
  const v1 = createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`, "utf8")
    .digest("hex");
  return `t=${timestamp},v1=${v1}`;
}

describe("verifyStripeWebhookSignature", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("accepts a valid Stripe-Signature header", () => {
    const payload = '{"id":"evt_test","type":"ping"}';
    const secret = "whsec_test_secret";
    const ts = Math.floor(Date.now() / 1000);
    const header = sign(payload, secret, ts);
    expect(verifyStripeWebhookSignature(payload, header, secret)).toBe(true);
  });

  it("rejects tampered payloads and bad signatures", () => {
    const payload = '{"id":"evt_test","type":"ping"}';
    const secret = "whsec_test_secret";
    const ts = Math.floor(Date.now() / 1000);
    const header = sign(payload, secret, ts);
    expect(
      verifyStripeWebhookSignature('{"id":"evt_other"}', header, secret),
    ).toBe(false);
    expect(
      verifyStripeWebhookSignature(
        payload,
        `t=${ts},v1=${"0".repeat(64)}`,
        secret,
      ),
    ).toBe(false);
    expect(verifyStripeWebhookSignature(payload, "", secret)).toBe(false);
  });

  it("rejects expired timestamps outside tolerance", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const payload = "{}";
    const secret = "whsec_test_secret";
    const oldTs = Math.floor(Date.now() / 1000) - 10_000;
    const header = sign(payload, secret, oldTs);
    expect(verifyStripeWebhookSignature(payload, header, secret, 300)).toBe(
      false,
    );
  });
});
