import { META_GRAPH_BASE } from "@/lib/meta/env";

export type GraphErrorBody = {
  error?: {
    message?: string;
    type?: string;
    code?: number;
    error_subcode?: number;
    fbtrace_id?: string;
  };
};

export class MetaGraphError extends Error {
  status: number;
  code?: number;
  type?: string;
  fbtraceId?: string;

  constructor(message: string, status: number, body?: GraphErrorBody) {
    super(message);
    this.name = "MetaGraphError";
    this.status = status;
    this.code = body?.error?.code;
    this.type = body?.error?.type;
    this.fbtraceId = body?.error?.fbtrace_id;
  }
}

type GraphRequestOptions = {
  method?: "GET" | "POST" | "DELETE";
  accessToken?: string;
  searchParams?: Record<string, string | undefined>;
  body?: Record<string, string | undefined>;
  /** Never pass tokens into logs — this flag only controls throwing. */
  form?: boolean;
};

function stripUndefined(
  input?: Record<string, string | undefined>,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!input) return out;
  for (const [k, v] of Object.entries(input)) {
    if (v !== undefined && v !== "") out[k] = v;
  }
  return out;
}

/**
 * Low-level Graph API helper. Never logs access tokens or response bodies that may contain them.
 */
export async function metaGraphRequest<T>(
  path: string,
  options: GraphRequestOptions = {},
): Promise<T> {
  const url = new URL(
    path.startsWith("http") ? path : `${META_GRAPH_BASE}${path.startsWith("/") ? path : `/${path}`}`,
  );
  const params = stripUndefined(options.searchParams);
  if (options.accessToken && !options.form) {
    params.access_token = options.accessToken;
  }
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  const init: RequestInit = {
    method: options.method ?? "GET",
    headers: {},
  };

  if (options.body || (options.form && options.accessToken)) {
    const form = new URLSearchParams(
      stripUndefined({
        ...options.body,
        ...(options.form && options.accessToken
          ? { access_token: options.accessToken }
          : {}),
      }),
    );
    init.headers = { "Content-Type": "application/x-www-form-urlencoded" };
    init.body = form.toString();
  }

  const res = await fetch(url, init);
  const json = (await res.json().catch(() => ({}))) as T & GraphErrorBody;

  if (!res.ok || json.error) {
    const message =
      json.error?.message ||
      `Meta Graph request failed with HTTP ${res.status}`;
    throw new MetaGraphError(message, res.status, json);
  }

  return json;
}

export async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}
