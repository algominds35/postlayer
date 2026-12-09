import { createHash, randomBytes } from "crypto";

const KEY_PREFIX = "pl_live_";

export function generateApiKey() {
  const secret = randomBytes(24).toString("base64url");
  const key = `${KEY_PREFIX}${secret}`;
  return {
    key,
    prefix: key.slice(0, 12),
    lastFour: key.slice(-4),
    hash: hashApiKey(key),
  };
}

export function hashApiKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export function maskApiKey(prefix: string, lastFour: string) {
  return `${prefix}${"•".repeat(16)}${lastFour}`;
}
