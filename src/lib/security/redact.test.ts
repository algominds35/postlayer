import { describe, expect, it } from "vitest";
import { redactString, redactToken, redactValue, safeErrorMessage } from "./redact";

describe("redact", () => {
  it("redacts tokens completely", () => {
    expect(redactToken("EAABxxxx")).toBe("[redacted]");
  });

  it("redacts bearer, API keys, and Meta tokens in strings", () => {
    const input =
      'Authorization: Bearer EAAB12345678901234567890 and key pl_live_abcdefghijklmnop and whsec_secretvaluehere';
    const out = redactString(input);
    expect(out).not.toContain("EAAB12345678901234567890");
    expect(out).not.toContain("pl_live_abcdefghijklmnop");
    expect(out).not.toContain("whsec_secretvaluehere");
    expect(out).toContain("[redacted]");
  });

  it("redacts sensitive object keys", () => {
    const out = redactValue({
      access_token: "secret",
      nested: { api_key: "pl_live_abc", ok: true },
      message: "Bearer EAAB12345678901234567890",
    }) as Record<string, unknown>;
    expect(out.access_token).toBe("[redacted]");
    expect((out.nested as Record<string, unknown>).api_key).toBe("[redacted]");
    expect((out.nested as Record<string, unknown>).ok).toBe(true);
    expect(String(out.message)).not.toContain("EAAB12345678901234567890");
  });

  it("safeErrorMessage never echoes secrets", () => {
    expect(safeErrorMessage(new Error("bad token EAAB12345678901234567890"))).not.toContain(
      "EAAB12345678901234567890",
    );
  });
});
