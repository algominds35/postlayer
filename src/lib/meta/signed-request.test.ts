import { createHmac } from "crypto";
import { describe, expect, it } from "vitest";
import { parseSignedRequest } from "./signed-request";

function base64Url(buf: Buffer | string) {
  const b = typeof buf === "string" ? Buffer.from(buf) : buf;
  return b
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function makeSignedRequest(payload: object, secret: string) {
  const encodedPayload = base64Url(JSON.stringify(payload));
  const sig = createHmac("sha256", secret).update(encodedPayload).digest();
  return `${base64Url(sig)}.${encodedPayload}`;
}

describe("parseSignedRequest", () => {
  const secret = "meta-app-secret-test";

  it("accepts a valid HMAC-SHA256 signed_request", () => {
    const signed = makeSignedRequest(
      { algorithm: "HMAC-SHA256", user_id: "12345", issued_at: 1 },
      secret,
    );
    const parsed = parseSignedRequest(signed, secret);
    expect(parsed?.user_id).toBe("12345");
  });

  it("rejects tampered payloads", () => {
    const signed = makeSignedRequest(
      { algorithm: "HMAC-SHA256", user_id: "12345" },
      secret,
    );
    expect(parseSignedRequest(signed + "x", secret)).toBeNull();
    expect(parseSignedRequest(signed, "wrong-secret")).toBeNull();
  });
});
