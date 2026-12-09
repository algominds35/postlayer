import { createHmac, timingSafeEqual } from "crypto";
import type Stripe from "stripe";
import { getStripe } from "./client";
import { getStripeEnv } from "./env";

/**
 * Verify a Stripe webhook signature (Stripe-Signature header).
 * Prefer constructStripeEvent in production; this helper is exported for unit tests
 * that exercise the HMAC path without network I/O.
 */
export function verifyStripeWebhookSignature(
  payload: string,
  signatureHeader: string,
  secret: string,
  toleranceSeconds = 300,
): boolean {
  if (!payload || !signatureHeader || !secret) return false;

  const parts = signatureHeader.split(",").map((p) => p.trim());
  let timestamp = "";
  const signatures: string[] = [];
  for (const part of parts) {
    const [k, v] = part.split("=");
    if (k === "t") timestamp = v ?? "";
    if (k === "v1" && v) signatures.push(v);
  }
  if (!timestamp || signatures.length === 0) return false;

  const ts = Number(timestamp);
  if (!Number.isFinite(ts)) return false;
  const skew = Math.abs(Math.floor(Date.now() / 1000) - ts);
  if (skew > toleranceSeconds) return false;

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`, "utf8")
    .digest("hex");

  return signatures.some((sig) => {
    try {
      const a = Buffer.from(expected, "hex");
      const b = Buffer.from(sig, "hex");
      if (a.length !== b.length) return false;
      return timingSafeEqual(a, b);
    } catch {
      return false;
    }
  });
}

/** Construct a Stripe event after signature verification (throws on failure). */
export function constructStripeEvent(
  payload: string | Buffer,
  signatureHeader: string,
): Stripe.Event {
  const { webhookSecret, hasWebhookSecret } = getStripeEnv();
  if (!hasWebhookSecret) {
    throw new Error("STRIPE_WEBHOOK_SECRET is not configured");
  }
  return getStripe().webhooks.constructEvent(
    payload,
    signatureHeader,
    webhookSecret,
  );
}
