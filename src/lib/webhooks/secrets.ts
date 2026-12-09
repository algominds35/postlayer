import { createHash, createHmac, randomBytes } from "crypto";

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
