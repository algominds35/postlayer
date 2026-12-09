import type { PostLayerClient } from "./client";

/**
 * MCP tool surface for PostLayer architecture prep.
 *
 * Honest scope:
 * - Local / self-hosted scaffold wrapping `/api/v1` with the customer's API key
 * - Meta Instagram + Facebook only (same as live REST)
 * - Not a hosted multi-agent product; Meta OAuth consent still happens in the dashboard
 */

export const MCP_CONSENT_NOTICE =
  "Publishing uses accounts the workspace owner connected via Meta OAuth in the PostLayer dashboard. MCP never bypasses Meta consent or uses shared platform tokens — supply your workspace API key (POSTLAYER_API_KEY).";

export type ToolDefinition = {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
    additionalProperties?: boolean;
  };
};

export const mcpToolDefinitions: ToolDefinition[] = [
  {
    name: "list_accounts",
    description:
      "List connected social accounts for the API key's workspace (Instagram/Facebook today). " +
      MCP_CONSENT_NOTICE,
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "prepare_post",
    description:
      "Validate and assemble a publish/schedule payload without calling the API. Use before publish_post or schedule_post. " +
      MCP_CONSENT_NOTICE,
    inputSchema: {
      type: "object",
      properties: {
        socialAccountIds: {
          type: "array",
          items: { type: "string", format: "uuid" },
          minItems: 1,
          maxItems: 20,
          description: "Connected account UUIDs from list_accounts",
        },
        text: { type: "string", maxLength: 5000 },
        mediaUrls: {
          type: "array",
          items: { type: "string", format: "uri" },
          maxItems: 10,
          description: "Public HTTPS media URLs Meta can fetch",
        },
        scheduledAt: {
          type: "string",
          description: "Optional future ISO-8601 timestamp for scheduling",
        },
      },
      required: ["socialAccountIds"],
      additionalProperties: false,
    },
  },
  {
    name: "publish_post",
    description:
      "Publish immediately via POST /v1/posts. Requires approved=true (human/agent confirmation). " +
      MCP_CONSENT_NOTICE,
    inputSchema: {
      type: "object",
      properties: {
        approved: {
          type: "boolean",
          description: "Must be true to publish — safety gate against accidental posts",
        },
        socialAccountIds: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
        },
        text: { type: "string" },
        mediaUrls: { type: "array", items: { type: "string" } },
        idempotencyKey: { type: "string", maxLength: 128 },
      },
      required: ["approved", "socialAccountIds"],
      additionalProperties: false,
    },
  },
  {
    name: "schedule_post",
    description:
      "Schedule a post for a future time via POST /v1/posts with scheduledAt. Requires approved=true. " +
      MCP_CONSENT_NOTICE,
    inputSchema: {
      type: "object",
      properties: {
        approved: { type: "boolean" },
        socialAccountIds: {
          type: "array",
          items: { type: "string" },
          minItems: 1,
        },
        text: { type: "string" },
        mediaUrls: { type: "array", items: { type: "string" } },
        scheduledAt: {
          type: "string",
          description: "Future ISO-8601 timestamp with offset",
        },
        idempotencyKey: { type: "string", maxLength: 128 },
      },
      required: ["approved", "socialAccountIds", "scheduledAt"],
      additionalProperties: false,
    },
  },
  {
    name: "get_post_status",
    description:
      "Fetch a post by id (status, targets, errors) via GET /v1/posts/{id}. " +
      MCP_CONSENT_NOTICE,
    inputSchema: {
      type: "object",
      properties: {
        postId: { type: "string", format: "uuid" },
      },
      required: ["postId"],
      additionalProperties: false,
    },
  },
];

export type ToolCallResult = {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
};

function textResult(payload: unknown, isError = false): ToolCallResult {
  return {
    content: [
      {
        type: "text",
        text: typeof payload === "string" ? payload : JSON.stringify(payload, null, 2),
      },
    ],
    isError,
  };
}

function asStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  if (!value.every((v) => typeof v === "string" && v.trim().length > 0)) return null;
  return value.map((v) => String(v).trim());
}

export type PreparedPost = {
  socialAccountIds: string[];
  text?: string;
  mediaUrls?: string[];
  scheduledAt?: string;
  notes: string[];
};

export function preparePostPayload(args: Record<string, unknown>): {
  ok: true;
  prepared: PreparedPost;
} | { ok: false; error: string } {
  const socialAccountIds = asStringArray(args.socialAccountIds);
  if (!socialAccountIds?.length) {
    return { ok: false, error: "socialAccountIds must be a non-empty string array" };
  }
  if (socialAccountIds.length > 20) {
    return { ok: false, error: "socialAccountIds max is 20" };
  }

  const notes: string[] = [
    "Payload validated locally only — not submitted to Meta or PostLayer yet.",
    "Connect accounts via dashboard OAuth before publishing.",
    "Instagram image posts need a public HTTPS JPEG URL Meta can fetch.",
  ];

  let text: string | undefined;
  if (args.text !== undefined) {
    if (typeof args.text !== "string") {
      return { ok: false, error: "text must be a string" };
    }
    if (args.text.length > 5000) {
      return { ok: false, error: "text max length is 5000" };
    }
    text = args.text;
  }

  let mediaUrls: string[] | undefined;
  if (args.mediaUrls !== undefined) {
    const urls = asStringArray(args.mediaUrls);
    if (!urls) return { ok: false, error: "mediaUrls must be an array of strings" };
    if (urls.length > 10) return { ok: false, error: "mediaUrls max is 10" };
    for (const u of urls) {
      try {
        const parsed = new URL(u);
        if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
          return { ok: false, error: `Invalid media URL protocol: ${u}` };
        }
      } catch {
        return { ok: false, error: `Invalid media URL: ${u}` };
      }
    }
    mediaUrls = urls;
  }

  let scheduledAt: string | undefined;
  if (args.scheduledAt !== undefined) {
    if (typeof args.scheduledAt !== "string") {
      return { ok: false, error: "scheduledAt must be an ISO-8601 string" };
    }
    const when = Date.parse(args.scheduledAt);
    if (Number.isNaN(when)) {
      return { ok: false, error: "scheduledAt is not a valid date" };
    }
    if (when <= Date.now()) {
      return { ok: false, error: "scheduledAt must be in the future" };
    }
    scheduledAt = args.scheduledAt;
    notes.push("scheduledAt is set — use schedule_post (not publish_post) to submit.");
  }

  if (!text && (!mediaUrls || mediaUrls.length === 0)) {
    notes.push("Warning: empty text and media — Meta may reject the publish.");
  }

  return {
    ok: true,
    prepared: { socialAccountIds, text, mediaUrls, scheduledAt, notes },
  };
}

export async function handleMcpTool(
  name: string,
  args: Record<string, unknown>,
  client: PostLayerClient,
): Promise<ToolCallResult> {
  switch (name) {
    case "list_accounts": {
      const res = await client.listAccounts();
      if (!res.ok) {
        return textResult(
          { error: res.error, hint: MCP_CONSENT_NOTICE },
          true,
        );
      }
      return textResult({
        accounts: res.data.accounts,
        connectHint: res.data.connectHint,
        notice: MCP_CONSENT_NOTICE,
      });
    }
    case "prepare_post": {
      const prepared = preparePostPayload(args);
      if (!prepared.ok) return textResult({ error: prepared.error }, true);
      return textResult({
        prepared: prepared.prepared,
        nextSteps: [
          "Call publish_post with approved=true for immediate publish (omit scheduledAt).",
          "Call schedule_post with approved=true when scheduledAt is set.",
        ],
      });
    }
    case "publish_post": {
      if (args.approved !== true) {
        return textResult(
          {
            error: "approval_required",
            message:
              "publish_post requires approved=true. Prepare the payload, confirm with the user, then retry.",
          },
          true,
        );
      }
      if (args.scheduledAt !== undefined) {
        return textResult(
          {
            error: "use_schedule_post",
            message: "For future times use schedule_post, not publish_post.",
          },
          true,
        );
      }
      const prepared = preparePostPayload(args);
      if (!prepared.ok) return textResult({ error: prepared.error }, true);
      const { socialAccountIds, text, mediaUrls } = prepared.prepared;
      const res = await client.createPost(
        { socialAccountIds, text, mediaUrls },
        typeof args.idempotencyKey === "string" ? args.idempotencyKey : undefined,
      );
      if (!res.ok) return textResult({ error: res.error }, true);
      return textResult(res.data);
    }
    case "schedule_post": {
      if (args.approved !== true) {
        return textResult(
          {
            error: "approval_required",
            message:
              "schedule_post requires approved=true after the user confirms the content and time.",
          },
          true,
        );
      }
      const prepared = preparePostPayload(args);
      if (!prepared.ok) return textResult({ error: prepared.error }, true);
      if (!prepared.prepared.scheduledAt) {
        return textResult(
          { error: "scheduledAt_required", message: "schedule_post requires scheduledAt" },
          true,
        );
      }
      const { socialAccountIds, text, mediaUrls, scheduledAt } = prepared.prepared;
      const res = await client.createPost(
        { socialAccountIds, text, mediaUrls, scheduledAt },
        typeof args.idempotencyKey === "string" ? args.idempotencyKey : undefined,
      );
      if (!res.ok) return textResult({ error: res.error }, true);
      return textResult(res.data);
    }
    case "get_post_status": {
      if (typeof args.postId !== "string" || !args.postId.trim()) {
        return textResult({ error: "postId is required" }, true);
      }
      const res = await client.getPost(args.postId.trim());
      if (!res.ok) return textResult({ error: res.error }, true);
      return textResult(res.data);
    }
    default:
      return textResult({ error: `Unknown tool: ${name}` }, true);
  }
}
