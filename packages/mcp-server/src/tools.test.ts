import { describe, expect, it, vi } from "vitest";
import { PostLayerClient } from "./client";
import {
  handleMcpTool,
  mcpToolDefinitions,
  preparePostPayload,
} from "./tools";

function mockFetch(handler: (url: string, init?: RequestInit) => Promise<Response>) {
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.toString();
    return handler(url, init);
  }) as unknown as typeof fetch;
}

describe("mcp tool definitions", () => {
  it("exposes the five scaffold tools", () => {
    expect(mcpToolDefinitions.map((t) => t.name).sort()).toEqual(
      [
        "get_post_status",
        "list_accounts",
        "prepare_post",
        "publish_post",
        "schedule_post",
      ].sort(),
    );
  });

  it("mentions customer API key / Meta consent in descriptions", () => {
    for (const tool of mcpToolDefinitions) {
      expect(tool.description.toLowerCase()).toMatch(/api key|consent|oauth/);
    }
  });
});

describe("preparePostPayload", () => {
  it("validates account ids and media urls", () => {
    const ok = preparePostPayload({
      socialAccountIds: ["00000000-0000-4000-8000-000000000001"],
      text: "Hello",
      mediaUrls: ["https://cdn.example.com/a.jpg"],
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.prepared.mediaUrls).toHaveLength(1);
      expect(ok.prepared.notes.length).toBeGreaterThan(0);
    }
  });

  it("rejects past scheduledAt", () => {
    const bad = preparePostPayload({
      socialAccountIds: ["00000000-0000-4000-8000-000000000001"],
      scheduledAt: "2020-01-01T00:00:00.000Z",
    });
    expect(bad.ok).toBe(false);
  });
});

describe("handleMcpTool", () => {
  it("list_accounts calls GET /v1/accounts with bearer key", async () => {
    const fetchImpl = mockFetch(async (url, init) => {
      expect(url).toBe("http://localhost:3000/api/v1/accounts");
      expect(init?.headers).toMatchObject({
        Authorization: "Bearer pl_test_abc",
      });
      return new Response(
        JSON.stringify({
          success: true,
          accounts: [{ id: "a1", provider: "instagram" }],
        }),
        { status: 200 },
      );
    });
    const client = new PostLayerClient({
      baseUrl: "http://localhost:3000",
      apiKey: "pl_test_abc",
      fetchImpl,
    });
    const result = await handleMcpTool("list_accounts", {}, client);
    expect(result.isError).toBeFalsy();
    expect(result.content[0].text).toContain("instagram");
  });

  it("publish_post refuses without approved=true", async () => {
    const fetchImpl = mockFetch(async () => {
      throw new Error("should not fetch");
    });
    const client = new PostLayerClient({
      baseUrl: "http://localhost:3000",
      apiKey: "pl_test_abc",
      fetchImpl,
    });
    const result = await handleMcpTool(
      "publish_post",
      {
        approved: false,
        socialAccountIds: ["00000000-0000-4000-8000-000000000001"],
        text: "nope",
      },
      client,
    );
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("approval_required");
  });

  it("publish_post posts when approved", async () => {
    const fetchImpl = mockFetch(async (url, init) => {
      expect(url).toBe("http://localhost:3000/api/v1/posts");
      expect(init?.method).toBe("POST");
      const body = JSON.parse(String(init?.body));
      expect(body.socialAccountIds).toHaveLength(1);
      expect(body.scheduledAt).toBeUndefined();
      return new Response(
        JSON.stringify({ success: true, post: { id: "p1", status: "published" } }),
        { status: 200 },
      );
    });
    const client = new PostLayerClient({
      baseUrl: "http://localhost:3000",
      apiKey: "pl_test_abc",
      fetchImpl,
    });
    const result = await handleMcpTool(
      "publish_post",
      {
        approved: true,
        socialAccountIds: ["00000000-0000-4000-8000-000000000001"],
        text: "Hello",
        mediaUrls: ["https://cdn.example.com/a.jpg"],
      },
      client,
    );
    expect(result.isError).toBeFalsy();
    expect(result.content[0].text).toContain("published");
  });

  it("schedule_post requires future scheduledAt and approval", async () => {
    const fetchImpl = mockFetch(async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      expect(body.scheduledAt).toMatch(/^2030-/);
      return new Response(
        JSON.stringify({ success: true, post: { id: "p2", status: "scheduled" } }),
        { status: 200 },
      );
    });
    const client = new PostLayerClient({
      baseUrl: "http://localhost:3000",
      apiKey: "pl_test_abc",
      fetchImpl,
    });
    const denied = await handleMcpTool(
      "schedule_post",
      {
        approved: false,
        socialAccountIds: ["00000000-0000-4000-8000-000000000001"],
        scheduledAt: "2030-01-15T15:00:00.000Z",
      },
      client,
    );
    expect(denied.isError).toBe(true);

    const ok = await handleMcpTool(
      "schedule_post",
      {
        approved: true,
        socialAccountIds: ["00000000-0000-4000-8000-000000000001"],
        text: "Later",
        scheduledAt: "2030-01-15T15:00:00.000Z",
      },
      client,
    );
    expect(ok.isError).toBeFalsy();
    expect(ok.content[0].text).toContain("scheduled");
  });

  it("get_post_status fetches by id", async () => {
    const fetchImpl = mockFetch(async (url) => {
      expect(url).toBe(
        "http://localhost:3000/api/v1/posts/00000000-0000-4000-8000-000000000099",
      );
      return new Response(
        JSON.stringify({
          success: true,
          post: { id: "00000000-0000-4000-8000-000000000099", status: "failed" },
        }),
        { status: 200 },
      );
    });
    const client = new PostLayerClient({
      baseUrl: "http://localhost:3000",
      apiKey: "pl_test_abc",
      fetchImpl,
    });
    const result = await handleMcpTool(
      "get_post_status",
      { postId: "00000000-0000-4000-8000-000000000099" },
      client,
    );
    expect(result.content[0].text).toContain("failed");
  });

  it("surfaces API errors without faking success", async () => {
    const fetchImpl = mockFetch(async () => {
      return new Response(
        JSON.stringify({
          success: false,
          error: { code: "publish_failed", message: "Meta Graph error" },
        }),
        { status: 502 },
      );
    });
    const client = new PostLayerClient({
      baseUrl: "http://localhost:3000",
      apiKey: "pl_test_abc",
      fetchImpl,
    });
    const result = await handleMcpTool(
      "publish_post",
      {
        approved: true,
        socialAccountIds: ["00000000-0000-4000-8000-000000000001"],
        text: "x",
      },
      client,
    );
    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain("publish_failed");
  });
});
