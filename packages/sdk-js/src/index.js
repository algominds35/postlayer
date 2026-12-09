/**
 * @postlayer/sdk — thin stub wrapping PostLayer `/api/v1`.
 * Auth: workspace API key via Authorization Bearer (or X-Api-Key).
 */

/**
 * @typedef {object} PostLayerClientOptions
 * @property {string} apiKey
 * @property {string} [baseUrl]
 * @property {typeof fetch} [fetchImpl]
 */

export class PostLayer {
  /**
   * @param {PostLayerClientOptions} options
   */
  constructor(options) {
    if (!options?.apiKey) {
      throw new Error("apiKey is required (workspace key from the PostLayer dashboard)");
    }
    this.apiKey = options.apiKey;
    this.baseUrl = (options.baseUrl || "http://localhost:3000").replace(/\/$/, "");
    this.fetchImpl = options.fetchImpl || fetch;
  }

  /**
   * @param {string} method
   * @param {string} path
   * @param {{ body?: unknown, idempotencyKey?: string }} [opts]
   */
  async request(method, path, opts = {}) {
    const headers = {
      Authorization: `Bearer ${this.apiKey}`,
      Accept: "application/json",
    };
    if (opts.body !== undefined) headers["Content-Type"] = "application/json";
    if (opts.idempotencyKey) headers["Idempotency-Key"] = opts.idempotencyKey;

    const url = `${this.baseUrl}/api${path.startsWith("/v1") ? path : `/v1${path}`}`;
    const res = await this.fetchImpl(url, {
      method,
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const err = new Error(data?.error?.message || `HTTP ${res.status}`);
      err.status = res.status;
      err.code = data?.error?.code;
      err.details = data;
      throw err;
    }
    return data;
  }

  listAccounts() {
    return this.request("GET", "/v1/accounts");
  }

  /**
   * @param {{ socialAccountIds: string[], text?: string, mediaUrls?: string[], scheduledAt?: string, idempotencyKey?: string }} input
   */
  createPost(input) {
    const { idempotencyKey, ...body } = input;
    return this.request("POST", "/v1/posts", { body, idempotencyKey });
  }

  /** @param {string} postId */
  getPost(postId) {
    return this.request("GET", `/v1/posts/${postId}`);
  }

  /** @param {string} postId */
  cancelPost(postId) {
    return this.request("POST", `/v1/posts/${postId}/cancel`);
  }

  health() {
    return this.request("GET", "/v1/health");
  }
}

export default PostLayer;
