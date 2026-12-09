import { afterEach, describe, expect, it, vi } from "vitest";
import { facebookAdapter } from "./facebook";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("facebookAdapter.publish", () => {
  it("publishes a Page photo via Graph API", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: "photo_1", post_id: "page_1_post_1" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await facebookAdapter.publish(
      "page-token",
      {
        provider: "meta_facebook",
        externalAccountId: "page_1",
        displayName: "Demo Page",
      },
      { text: "Hello", mediaUrls: ["https://cdn.example.com/a.jpg"] },
    );

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.externalPostId).toBe("page_1_post_1");
    }
    expect(fetchMock).toHaveBeenCalledOnce();
    const calledUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(calledUrl).toContain("/page_1/photos");
  });

  it("returns content_required without text or media", async () => {
    const result = await facebookAdapter.publish(
      "page-token",
      {
        provider: "meta_facebook",
        externalAccountId: "page_1",
        displayName: "Demo Page",
      },
      {},
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorCode).toBe("content_required");
    }
  });

  it("maps Graph errors without inventing success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({
          error: { message: "Invalid OAuth access token", code: 190 },
        }),
      }),
    );

    const result = await facebookAdapter.publish(
      "bad-token",
      {
        provider: "meta_facebook",
        externalAccountId: "page_1",
        displayName: "Demo Page",
      },
      { text: "Hello" },
    );

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorMessage).toContain("Invalid OAuth access token");
    }
  });
});
