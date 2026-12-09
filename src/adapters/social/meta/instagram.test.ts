import { afterEach, describe, expect, it, vi } from "vitest";
import { instagramAdapter } from "./instagram";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("instagramAdapter.publish", () => {
  it("requires a public image URL", async () => {
    const result = await instagramAdapter.publish(
      "token",
      {
        provider: "meta_instagram",
        externalAccountId: "ig_1",
        displayName: "@demo",
      },
      { text: "no media" },
    );
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errorCode).toBe("media_required");
  });

  it("creates container, waits, then publishes", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: "container_1" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ status_code: "FINISHED" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: "media_99" }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ permalink: "https://instagram.com/p/abc" }),
      });

    vi.stubGlobal("fetch", fetchMock);

    const result = await instagramAdapter.publish(
      "token",
      {
        provider: "meta_instagram",
        externalAccountId: "ig_1",
        displayName: "@demo",
      },
      {
        text: "Ship it",
        mediaUrls: ["https://cdn.example.com/photo.jpg"],
      },
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.externalPostId).toBe("media_99");
      expect(result.permalink).toContain("instagram.com");
    }
    expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(3);
  });
});
