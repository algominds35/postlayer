import { describe, expect, it } from "vitest";
import {
  assertSafeHttpUrl,
  assertSafeMediaUrls,
  assertSafeWebhookUrl,
} from "./safe-url";

describe("assertSafeHttpUrl / media", () => {
  it("accepts public HTTPS media URLs", () => {
    const result = assertSafeHttpUrl("https://cdn.example.com/photo.jpg", "media");
    expect(result.ok).toBe(true);
  });

  it("rejects http media URLs", () => {
    const result = assertSafeHttpUrl("http://cdn.example.com/a.jpg", "media");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("https_required");
  });

  it("rejects localhost and private IPs for media", () => {
    expect(assertSafeHttpUrl("https://localhost/x", "media").ok).toBe(false);
    expect(assertSafeHttpUrl("https://127.0.0.1/x", "media").ok).toBe(false);
    expect(assertSafeHttpUrl("https://10.0.0.5/x", "media").ok).toBe(false);
    expect(assertSafeHttpUrl("https://192.168.1.1/x", "media").ok).toBe(false);
    expect(assertSafeHttpUrl("https://169.254.169.254/latest", "media").ok).toBe(false);
    expect(assertSafeHttpUrl("https://172.16.0.1/x", "media").ok).toBe(false);
  });

  it("rejects credentials in URL", () => {
    const result = assertSafeHttpUrl("https://user:pass@cdn.example.com/a.jpg", "media");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("credentials_in_url");
  });

  it("rejects non-http schemes", () => {
    expect(assertSafeHttpUrl("file:///etc/passwd", "media").ok).toBe(false);
    expect(assertSafeHttpUrl("ftp://cdn.example.com/a.jpg", "media").ok).toBe(false);
  });

  it("validates media URL arrays", () => {
    expect(assertSafeMediaUrls(undefined).ok).toBe(true);
    expect(assertSafeMediaUrls(["https://cdn.example.com/a.jpg"]).ok).toBe(true);
    expect(assertSafeMediaUrls(["https://127.0.0.1/a.jpg"]).ok).toBe(false);
  });
});

describe("assertSafeWebhookUrl", () => {
  it("requires HTTPS except localhost http", () => {
    expect(assertSafeWebhookUrl("https://hooks.example.com/pl").ok).toBe(true);
    expect(assertSafeWebhookUrl("http://localhost:4000/hook").ok).toBe(true);
    expect(assertSafeWebhookUrl("http://hooks.example.com/pl").ok).toBe(false);
  });

  it("blocks private webhook targets", () => {
    expect(assertSafeWebhookUrl("https://10.1.2.3/hook").ok).toBe(false);
    expect(assertSafeWebhookUrl("https://169.254.169.254/").ok).toBe(false);
    expect(assertSafeWebhookUrl("https://metadata.google.internal/").ok).toBe(false);
  });
});
