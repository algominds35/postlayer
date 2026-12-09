/**
 * Thin HTTP client for PostLayer `/api/v1`.
 * MCP tools and SDK stubs authenticate with the customer's workspace API key —
 * never Meta app secrets or shared platform credentials.
 */

export type PostLayerClientConfig = {
  /** Base origin, e.g. https://app.example.com or http://localhost:3000 */
  baseUrl: string;
  /** Workspace API key (`pl_live_…` / `pl_test_…`) */
  apiKey: string;
  /** Optional fetch implementation (injectable for tests) */
  fetchImpl?: typeof fetch;
};

export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error: { code: string; message: string; details?: unknown } };

function normalizeBaseUrl(baseUrl: string) {
  return baseUrl.replace(/\/$/, "");
}

export class PostLayerClient {
  readonly baseUrl: string;
  readonly apiKey: string;
  private readonly fetchImpl: typeof fetch;

  constructor(config: PostLayerClientConfig) {
    if (!config.apiKey?.trim()) {
      throw new Error(
        "POSTLAYER_API_KEY is required. Use a workspace API key from the dashboard — not Meta app secrets.",
      );
    }
    this.baseUrl = normalizeBaseUrl(config.baseUrl || "http://localhost:3000");
    this.apiKey = config.apiKey.trim();
    this.fetchImpl = config.fetchImpl ?? fetch;
  }

  private apiUrl(path: string) {
    const p = path.startsWith("/") ? path : `/${path}`;
    return `${this.baseUrl}/api${p.startsWith("/v1") ? p : `/v1${p}`}`;
  }

  async request<T>(
    method: string,
    path: string,
    opts?: { body?: unknown; idempotencyKey?: string },
  ): Promise<ApiResult<T>> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
      Accept: "application/json",
    };
    if (opts?.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    if (opts?.idempotencyKey) {
      headers["Idempotency-Key"] = opts.idempotencyKey;
    }

    const res = await this.fetchImpl(this.apiUrl(path), {
      method,
      headers,
      body: opts?.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });

    let json: unknown = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }

    if (!res.ok) {
      const err =
        json &&
        typeof json === "object" &&
        "error" in json &&
        (json as { error?: { code?: string; message?: string; details?: unknown } }).error
          ? (json as { error: { code?: string; message?: string; details?: unknown } }).error
          : null;
      return {
        ok: false,
        status: res.status,
        error: {
          code: err?.code ?? "http_error",
          message: err?.message ?? `HTTP ${res.status}`,
          details: err?.details ?? json,
        },
      };
    }

    return { ok: true, status: res.status, data: json as T };
  }

  listAccounts() {
    return this.request<{
      success: boolean;
      accounts: unknown[];
      connectHint?: string;
    }>("GET", "/v1/accounts");
  }

  createPost(
    body: {
      socialAccountIds: string[];
      text?: string;
      mediaUrls?: string[];
      scheduledAt?: string;
    },
    idempotencyKey?: string,
  ) {
    return this.request<{ success: boolean; post?: unknown }>("POST", "/v1/posts", {
      body,
      idempotencyKey,
    });
  }

  getPost(id: string) {
    return this.request<{ success: boolean; post?: unknown }>("GET", `/v1/posts/${id}`);
  }
}

export function clientFromEnv(
  env: NodeJS.ProcessEnv = process.env,
  fetchImpl?: typeof fetch,
): PostLayerClient {
  return new PostLayerClient({
    baseUrl: env.POSTLAYER_BASE_URL || env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    apiKey: env.POSTLAYER_API_KEY || "",
    fetchImpl,
  });
}
