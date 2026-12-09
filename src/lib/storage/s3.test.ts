import { afterEach, describe, expect, it } from "vitest";
import { createPresignedUpload, getS3Env } from "./s3";

const KEYS = [
  "S3_ENDPOINT",
  "S3_REGION",
  "S3_BUCKET",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
  "S3_PUBLIC_BASE_URL",
] as const;

const originals = Object.fromEntries(
  KEYS.map((k) => [k, process.env[k]]),
) as Record<(typeof KEYS)[number], string | undefined>;

afterEach(() => {
  for (const k of KEYS) {
    const v = originals[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

describe("s3 scaffolding", () => {
  it("reports missing config", async () => {
    for (const k of KEYS) delete process.env[k];
    expect(getS3Env().isConfigured).toBe(false);
    const result = await createPresignedUpload({
      workspaceId: "ws",
      filename: "a.jpg",
      contentType: "image/jpeg",
      byteSize: 100,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errorCode).toBe("s3_not_configured");
  });

  it("does not fake success when credentials exist without signer", async () => {
    process.env.S3_ENDPOINT = "https://s3.example.com";
    process.env.S3_REGION = "auto";
    process.env.S3_BUCKET = "postlayer";
    process.env.S3_ACCESS_KEY_ID = "key";
    process.env.S3_SECRET_ACCESS_KEY = "secret";
    expect(getS3Env().isConfigured).toBe(true);
    const result = await createPresignedUpload({
      workspaceId: "ws",
      filename: "a.jpg",
      contentType: "image/jpeg",
      byteSize: 100,
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errorCode).toBe("s3_presign_not_implemented");
  });
});
