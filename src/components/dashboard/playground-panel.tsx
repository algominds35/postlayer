"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ENDPOINTS = [
  { method: "GET", path: "/api/v1/health", auth: false, body: "" },
  { method: "GET", path: "/api/v1/accounts", auth: true, body: "" },
  {
    method: "POST",
    path: "/api/v1/posts",
    auth: true,
    body: JSON.stringify(
      {
        socialAccountIds: ["00000000-0000-0000-0000-000000000000"],
        text: "Hello from PostLayer playground",
        mediaUrls: ["https://example.com/image.jpg"],
      },
      null,
      2,
    ),
  },
  { method: "GET", path: "/api/v1/posts?limit=10", auth: true, body: "" },
  { method: "GET", path: "/api/v1/webhooks", auth: true, body: "" },
  { method: "GET", path: "/api/v1/media", auth: true, body: "" },
  {
    method: "GET",
    path: "/api/v1/analytics?postId=",
    auth: true,
    body: "",
  },
] as const;

export function PlaygroundPanel() {
  const [apiKey, setApiKey] = useState("");
  const [method, setMethod] = useState("GET");
  const [path, setPath] = useState("/api/v1/health");
  const [body, setBody] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");
  const [response, setResponse] = useState<string | null>(null);
  const [status, setStatus] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  function applyPreset(index: number) {
    const preset = ENDPOINTS[index];
    setMethod(preset.method);
    setPath(preset.path);
    setBody(preset.body);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResponse(null);
    setStatus(null);
    startTransition(async () => {
      const headers: Record<string, string> = {
        Accept: "application/json",
      };
      const needsAuth = !path.includes("/v1/health") && !path.includes("openapi");
      if (needsAuth) {
        if (!apiKey.trim()) {
          setResponse("Paste a workspace API key to call authenticated /v1 routes.");
          return;
        }
        headers.Authorization = `Bearer ${apiKey.trim()}`;
      }
      if (idempotencyKey.trim()) {
        headers["Idempotency-Key"] = idempotencyKey.trim();
      }
      if (method !== "GET" && method !== "HEAD" && body.trim()) {
        headers["Content-Type"] = "application/json";
      }

      try {
        const res = await fetch(path, {
          method,
          headers,
          body:
            method !== "GET" && method !== "HEAD" && body.trim()
              ? body
              : undefined,
        });
        setStatus(res.status);
        const text = await res.text();
        try {
          setResponse(JSON.stringify(JSON.parse(text), null, 2));
        } catch {
          setResponse(text);
        }
      } catch (err) {
        setResponse(err instanceof Error ? err.message : "Request failed");
      }
    });
  }

  return (
    <div className="space-y-6">
      <p className="text-sm text-[var(--muted-foreground)]">
        Calls hit the real <code className="font-[family-name:var(--font-mono)]">/api/v1</code>{" "}
        routes. Authenticated endpoints require a live API key from this workspace — responses
        are never simulated.
      </p>

      <div className="flex flex-wrap gap-2">
        {ENDPOINTS.map((ep, i) => (
          <button
            key={`${ep.method}-${ep.path}`}
            type="button"
            onClick={() => applyPreset(i)}
            className="rounded-md border border-[var(--border)] px-2.5 py-1 text-xs hover:bg-[var(--muted)]"
          >
            {ep.method} {ep.path.replace("/api", "")}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="apiKey">API key</Label>
          <Input
            id="apiKey"
            type="password"
            autoComplete="off"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="pl_live_…"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-[120px_1fr]">
          <div className="space-y-2">
            <Label htmlFor="method">Method</Label>
            <select
              id="method"
              className="flex h-10 w-full rounded-md border border-[var(--border)] bg-transparent px-3 text-sm"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
            >
              {["GET", "POST", "DELETE"].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="path">Path</Label>
            <Input
              id="path"
              value={path}
              onChange={(e) => setPath(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="idem">Idempotency-Key (optional)</Label>
          <Input
            id="idem"
            value={idempotencyKey}
            onChange={(e) => setIdempotencyKey(e.target.value)}
            placeholder="unique-client-key"
          />
        </div>

        {(method === "POST" || method === "PUT" || method === "PATCH") && (
          <div className="space-y-2">
            <Label htmlFor="body">JSON body</Label>
            <textarea
              id="body"
              className="min-h-40 w-full rounded-md border border-[var(--border)] bg-transparent px-3 py-2 font-[family-name:var(--font-mono)] text-xs"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>
        )}

        <Button type="submit" variant="accent" disabled={pending}>
          {pending ? "Sending…" : "Send request"}
        </Button>
      </form>

      {(status !== null || response) && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)]">
          <div className="border-b border-[var(--border)] px-4 py-2 text-xs text-[var(--muted-foreground)]">
            Status {status ?? "—"}
          </div>
          <pre className="max-h-[420px] overflow-auto p-4 font-[family-name:var(--font-mono)] text-xs">
            {response}
          </pre>
        </div>
      )}
    </div>
  );
}
