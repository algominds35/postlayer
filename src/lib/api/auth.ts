import { createHash } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PlanId } from "@/config/pricing";
import { hashApiKey } from "@/lib/api-keys";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { ApiHttpError } from "./errors";
import {
  lookupIdempotency,
  requestBodyHash,
  storeIdempotency,
} from "./idempotency";
import { checkRateLimit } from "./rate-limit";
import { assertWithinPlanLimits, incrementUsage } from "./usage";
import { logApiRequest } from "./request-log";

export type ApiAuthContext = {
  admin: SupabaseClient;
  workspace: {
    id: string;
    name: string;
    slug: string;
    plan_id: PlanId;
  };
  apiKey: {
    id: string;
    name: string;
    workspace_id: string;
  };
  requestId: string;
  startedAt: number;
  path: string;
  method: string;
  idempotencyKey: string | null;
};

function extractBearer(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  if (match) return match[1].trim();
  const alt = request.headers.get("x-api-key");
  return alt?.trim() || null;
}

export async function authenticateApiRequest(
  request: Request,
  opts?: { requireIdempotency?: boolean },
): Promise<ApiAuthContext> {
  if (!getSupabaseEnv().isConfigured || !getSupabaseEnv().hasServiceRole) {
    throw new ApiHttpError(
      503,
      "supabase_not_configured",
      "Supabase URL and SUPABASE_SERVICE_ROLE_KEY are required for the public API.",
    );
  }

  const rawKey = extractBearer(request);
  if (!rawKey) {
    throw new ApiHttpError(
      401,
      "missing_api_key",
      "Provide Authorization: Bearer <api_key> or X-Api-Key.",
    );
  }

  if (!rawKey.startsWith("pl_live_") && !rawKey.startsWith("pl_test_")) {
    throw new ApiHttpError(
      401,
      "invalid_api_key",
      "API key format is invalid.",
    );
  }

  const admin = createAdminClient();
  const keyHash = hashApiKey(rawKey);

  const { data: apiKey, error } = await admin
    .from("api_keys")
    .select("id, name, workspace_id, revoked_at")
    .eq("key_hash", keyHash)
    .maybeSingle();

  if (error || !apiKey) {
    throw new ApiHttpError(401, "invalid_api_key", "API key not recognized.");
  }

  if (apiKey.revoked_at) {
    throw new ApiHttpError(401, "api_key_revoked", "API key has been revoked.");
  }

  const { data: workspace, error: wsError } = await admin
    .from("workspaces")
    .select("id, name, slug, plan_id")
    .eq("id", apiKey.workspace_id)
    .maybeSingle();

  if (wsError || !workspace) {
    throw new ApiHttpError(401, "workspace_not_found", "Workspace not found for API key.");
  }

  const url = new URL(request.url);
  const method = request.method.toUpperCase();
  const path = url.pathname;
  const idempotencyKey =
    request.headers.get("idempotency-key")?.trim() ||
    request.headers.get("x-idempotency-key")?.trim() ||
    null;

  if (opts?.requireIdempotency && !idempotencyKey && method !== "GET") {
    // Soft requirement — recommended but not hard-fail for all mutations
  }

  const rate = await checkRateLimit(admin, {
    workspaceId: workspace.id,
    apiKeyId: apiKey.id,
    planId: workspace.plan_id as PlanId,
  });

  if (!rate.ok) {
    throw new ApiHttpError(
      429,
      "rate_limited",
      "Rate limit exceeded. Retry after the reset window.",
      {
        limit: rate.limit,
        resetAt: rate.resetAt,
        retryAfterSeconds: rate.retryAfterSeconds,
      },
    );
  }

  const planCheck = await assertWithinPlanLimits(
    admin,
    workspace.id,
    workspace.plan_id as PlanId,
    "api_request",
  );
  if (!planCheck.ok) {
    throw new ApiHttpError(402, planCheck.code, planCheck.message);
  }

  await admin
    .from("api_keys")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", apiKey.id);

  await incrementUsage(admin, workspace.id, { apiRequests: 1 });

  return {
    admin,
    workspace: {
      id: workspace.id,
      name: workspace.name,
      slug: workspace.slug,
      plan_id: workspace.plan_id as PlanId,
    },
    apiKey: {
      id: apiKey.id,
      name: apiKey.name,
      workspace_id: apiKey.workspace_id,
    },
    requestId: createHash("sha256")
      .update(`${Date.now()}:${apiKey.id}:${path}`)
      .digest("hex")
      .slice(0, 16),
    startedAt: Date.now(),
    path,
    method,
    idempotencyKey,
  };
}

export async function withApiHandler(
  request: Request,
  handler: (
    ctx: ApiAuthContext,
    rawBody: unknown,
  ) => Promise<{
    status: number;
    body: Record<string, unknown>;
    headers?: Record<string, string>;
  }>,
  opts?: { parseJson?: boolean; skipAuth?: boolean },
) {
  const started = Date.now();
  let ctx: ApiAuthContext | null = null;
  let rawBody: unknown = null;

  try {
    if (opts?.parseJson !== false && request.method !== "GET" && request.method !== "HEAD") {
      rawBody = await request.json().catch(() => null);
    }

    ctx = await authenticateApiRequest(request);

    if (ctx.idempotencyKey && request.method !== "GET") {
      const existing = await lookupIdempotency(
        ctx.admin,
        ctx.workspace.id,
        ctx.idempotencyKey,
      );
      if (existing) {
        if (existing.request_hash !== requestBodyHash(rawBody)) {
          throw new ApiHttpError(
            409,
            "idempotency_key_reused",
            "Idempotency-Key was reused with a different request body.",
          );
        }
        const headers = new Headers({
          "X-Request-Id": ctx.requestId,
          "Idempotent-Replay": "true",
        });
        await logApiRequest(ctx.admin, {
          workspaceId: ctx.workspace.id,
          apiKeyId: ctx.apiKey.id,
          method: ctx.method,
          path: ctx.path,
          statusCode: existing.response_status,
          durationMs: Date.now() - started,
          request,
        });
        return Response.json(existing.response_body, {
          status: existing.response_status,
          headers,
        });
      }
    }

    const result = await handler(ctx, rawBody);
    const headers = new Headers(result.headers);
    headers.set("X-Request-Id", ctx.requestId);

    if (ctx.idempotencyKey && request.method !== "GET") {
      await storeIdempotency(ctx.admin, {
        workspaceId: ctx.workspace.id,
        apiKeyId: ctx.apiKey.id,
        key: ctx.idempotencyKey,
        path: ctx.path,
        body: rawBody,
        responseStatus: result.status,
        responseBody: result.body,
      });
    }

    await logApiRequest(ctx.admin, {
      workspaceId: ctx.workspace.id,
      apiKeyId: ctx.apiKey.id,
      method: ctx.method,
      path: ctx.path,
      statusCode: result.status,
      durationMs: Date.now() - started,
      errorCode:
        typeof result.body.error === "object" &&
        result.body.error &&
        "code" in (result.body.error as object)
          ? String((result.body.error as { code: string }).code)
          : undefined,
      request,
    });

    return Response.json(result.body, { status: result.status, headers });
  } catch (err) {
    const status = err instanceof ApiHttpError ? err.status : 500;
    const code = err instanceof ApiHttpError ? err.code : "internal_error";
    const message =
      err instanceof ApiHttpError
        ? err.message
        : err instanceof Error
          ? err.message
          : "Unexpected error";
    const details = err instanceof ApiHttpError ? err.details : undefined;
    const body = {
      success: false as const,
      error: { code, message, ...(details !== undefined ? { details } : {}) },
    };

    if (ctx) {
      await logApiRequest(ctx.admin, {
        workspaceId: ctx.workspace.id,
        apiKeyId: ctx.apiKey.id,
        method: ctx.method,
        path: ctx.path,
        statusCode: status,
        durationMs: Date.now() - started,
        errorCode: code,
        request,
      }).catch(() => undefined);
    }

    const headers = new Headers();
    if (ctx) headers.set("X-Request-Id", ctx.requestId);
    if (status === 429 && details && typeof details === "object" && "retryAfterSeconds" in details) {
      headers.set(
        "Retry-After",
        String((details as { retryAfterSeconds: number }).retryAfterSeconds),
      );
    }
    return Response.json(body, { status, headers });
  }
}
