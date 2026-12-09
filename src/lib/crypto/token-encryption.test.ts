import { afterEach, describe, expect, it } from "vitest";
import {
  decryptSecret,
  encryptSecret,
  hashOpaqueToken,
  isTokenEncryptionConfigured,
} from "./token-encryption";

const ORIGINAL = process.env.TOKEN_ENCRYPTION_KEY;

afterEach(() => {
  if (ORIGINAL === undefined) {
    delete process.env.TOKEN_ENCRYPTION_KEY;
  } else {
    process.env.TOKEN_ENCRYPTION_KEY = ORIGINAL;
  }
});

describe("token-encryption", () => {
  it("reports unconfigured without key", () => {
    delete process.env.TOKEN_ENCRYPTION_KEY;
    expect(isTokenEncryptionConfigured()).toBe(false);
    expect(() => encryptSecret("x")).toThrow(/TOKEN_ENCRYPTION_KEY/);
  });

  it("round-trips AES-256-GCM secrets", () => {
    process.env.TOKEN_ENCRYPTION_KEY = "test-passphrase-for-postlayer-phase2";
    const token = "EAAB…fake-token-value";
    const enc = encryptSecret(token);
    expect(enc.startsWith("v1.")).toBe(true);
    expect(enc).not.toContain(token);
    expect(decryptSecret(enc)).toBe(token);
  });

  it("hashes opaque oauth state", () => {
    expect(hashOpaqueToken("abc")).toHaveLength(64);
    expect(hashOpaqueToken("abc")).toBe(hashOpaqueToken("abc"));
    expect(hashOpaqueToken("abc")).not.toBe(hashOpaqueToken("abcd"));
  });
});
