import { describe, expect, it } from "vitest";
import { buildPublishRequests } from "@/lib/tools/request-generator";

describe("buildPublishRequests", () => {
  it("emits curl and javascript for /v1/posts", () => {
    const result = buildPublishRequests({
      baseUrl: "https://app.example/api",
      apiKey: "pl_test",
      socialAccountIds: ["00000000-0000-4000-8000-000000000001"],
      text: "Hello",
      mediaUrls: ["https://cdn.example.com/a.jpg"],
      scheduledAt: "2026-12-10T15:00:00.000Z",
    });

    expect(result.curl).toContain("POST 'https://app.example/api/v1/posts'");
    expect(result.curl).toContain("Authorization: Bearer pl_test");
    expect(result.javascript).toContain('method: "POST"');
    expect(result.body).toMatchObject({
      text: "Hello",
      scheduledAt: "2026-12-10T15:00:00.000Z",
    });
  });
});
