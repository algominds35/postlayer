import { createHmac, timingSafeEqual } from "crypto";

export type MetaSignedRequestPayload = {
  algorithm: string;
  issued_at?: number;
  expires?: number;
  user_id: string;
  [key: string]: unknown;
};

function base64UrlDecode(input: string) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, "base64");
}

/**
 * Verify Meta signed_request (deauthorize + data deletion callbacks).
 * Never log the raw signed_request or app secret.
 */
export function parseSignedRequest(
  signedRequest: string,
  appSecret: string,
): MetaSignedRequestPayload | null {
  const [encodedSig, payload] = signedRequest.split(".", 2);
  if (!encodedSig || !payload) return null;

  const sig = base64UrlDecode(encodedSig);
  const expected = createHmac("sha256", appSecret).update(payload).digest();

  if (sig.length !== expected.length || !timingSafeEqual(sig, expected)) {
    return null;
  }

  try {
    const data = JSON.parse(base64UrlDecode(payload).toString("utf8")) as MetaSignedRequestPayload;
    if (!data?.user_id || typeof data.user_id !== "string") return null;
    if (data.algorithm && data.algorithm !== "HMAC-SHA256") return null;
    return data;
  } catch {
    return null;
  }
}
