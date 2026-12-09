import { describe, expect, it } from "vitest";
import { getSocialAdapter, listLiveSocialAdapters, listSocialAdapters } from "./index";

describe("social adapter registry", () => {
  it("registers Meta adapters as live", () => {
    expect(getSocialAdapter("meta_instagram")?.isLive).toBe(true);
    expect(getSocialAdapter("meta_facebook")?.isLive).toBe(true);
    expect(listLiveSocialAdapters().map((a) => a.id).sort()).toEqual([
      "meta_facebook",
      "meta_instagram",
    ]);
  });

  it("marks other platforms coming soon", () => {
    const soon = listSocialAdapters().filter((a) => !a.isLive);
    expect(soon.map((a) => a.id)).toEqual(
      expect.arrayContaining(["x", "linkedin", "tiktok", "youtube", "pinterest", "threads"]),
    );
  });
});
