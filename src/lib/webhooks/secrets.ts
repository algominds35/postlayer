import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";

const SECRET_PREFIX = "whsec_";

export function generateWebhookSecret() {
  const secret = `${SECRET_PREFIX}${randomBytes(24).toString("base64url")}`;
  return {
    secret,
    prefix: secret.slice(0, 12),
    lastFour: secret.slice(-4),
    hash: hashWebhookSecret(secret),
  };
}

export function hashWebhookSecret(secret: string) {
  return createHash("sha256").update(secret).digest("hex");
}

export function signWebhookPayload(secret: string, body: string, timestamp: string) {
  return createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");
}

/**
 * Verify an inbound PostLayer webhook signature header (`v1=<hex>`).
 * Receivers should reject if timestamp skew exceeds maxSkewSeconds.
 */
export function verifyWebhookSignature(
  secret: string,
  body: string,
  timestamp: string,
  signatureHeader: string,
  maxSkewSeconds = 300,
): boolean {
  const ts = Number(timestamp);
  if (!Number.isFinite(ts)) return false;
  const skew = Math.abs(Math.floor(Date.now() / 1000) - ts);
  if (skew > maxSkewSeconds) return false;

  const expected = signWebhookPayload(secret, body, timestamp);
  const provided = signatureHeader.replace(/^v1=/, "").trim();
  if (!/^[a-f0-9]{64}$/i.test(provided)) return false;

  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(provided, "hex");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
