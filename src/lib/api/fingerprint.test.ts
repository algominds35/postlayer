import { describe, expect, it } from "vitest";
import { contentFingerprint, requestBodyHash } from "./fingerprint";

describe("contentFingerprint", () => {
  it("is stable regardless of account/media order", () => {
    const a = contentFingerprint({
      accountIds: ["b", "a"],
      text: " Hello ",
      mediaUrls: ["https://b.test", "https://a.test"],
    });
    const b = contentFingerprint({
      accountIds: ["a", "b"],
      text: "Hello",
      mediaUrls: ["https://a.test", "https://b.test"],
    });
    expect(a).toBe(b);
  });

  it("changes when caption changes", () => {
    const a = contentFingerprint({ accountIds: ["a"], text: "one" });
    const b = contentFingerprint({ accountIds: ["a"], text: "two" });
    expect(a).not.toBe(b);
  });
});

describe("requestBodyHash", () => {
  it("hashes objects consistently", () => {
    expect(requestBodyHash({ a: 1 })).toBe(requestBodyHash({ a: 1 }));
    expect(requestBodyHash({ a: 1 })).not.toBe(requestBodyHash({ a: 2 }));
  });
});
