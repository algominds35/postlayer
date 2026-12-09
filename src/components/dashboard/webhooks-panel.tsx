"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { WEBHOOK_EVENTS } from "@/lib/webhooks/events";

export type WebhookRow = {
  id: string;
  url: string;
  events: string[];
  active: boolean;
  description: string | null;
  secret_prefix: string | null;
  secret_last_four: string | null;
  created_at: string;
  revoked_at: string | null;
};

export function WebhooksPanel({
  initialWebhooks,
}: {
  initialWebhooks: WebhookRow[];
}) {
  const [webhooks, setWebhooks] = useState(initialWebhooks);
  const [url, setUrl] = useState("");
  const [events, setEvents] = useState<string[]>(["post.published", "post.failed"]);
  const [secretOnce, setSecretOnce] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggleEvent(event: string) {
    setEvents((prev) =>
      prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event],
    );
  }

  function refresh() {
    startTransition(async () => {
      const res = await fetch("/api/webhooks");
      const json = await res.json();
      if (res.ok) setWebhooks(json.webhooks ?? []);
    });
  }

  function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSecretOnce(null);
    startTransition(async () => {
      const res = await fetch("/api/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, events }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not create webhook");
        return;
      }
      setSecretOnce(json.secret);
      setUrl("");
      refresh();
    });
  }

  function onRevoke(id: string) {
    startTransition(async () => {
      await fetch(`/api/webhooks/${id}`, { method: "DELETE" });
      refresh();
    });
  }

  return (
    <div className="space-y-8">
      <form onSubmit={onCreate} className="max-w-xl space-y-4">
        <div className="space-y-2">
          <Label htmlFor="url">Endpoint URL</Label>
          <Input
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/hooks/postlayer"
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Events</Label>
          <div className="flex flex-wrap gap-2">
            {WEBHOOK_EVENTS.map((event) => (
              <label
                key={event}
                className="flex items-center gap-2 rounded-md border border-[var(--border)] px-2.5 py-1 text-xs"
              >
                <input
                  type="checkbox"
                  checked={events.includes(event)}
                  onChange={() => toggleEvent(event)}
                />
                {event}
              </label>
            ))}
          </div>
        </div>
        {error && (
          <div role="alert" className="text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
        {secretOnce && (
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm">
            Signing secret (shown once):{" "}
            <code className="font-[family-name:var(--font-mono)] break-all">
              {secretOnce}
            </code>
          </div>
        )}
        <Button type="submit" variant="accent" disabled={pending || events.length === 0}>
          {pending ? "Saving…" : "Create webhook"}
        </Button>
      </form>

      {webhooks.length === 0 ? (
        <p className="text-sm text-[var(--muted-foreground)]">
          No webhooks yet. Delivery attempts are logged only after real events fire.
        </p>
      ) : (
        <ul className="divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
          {webhooks.map((hook) => (
            <li
              key={hook.id}
              className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate font-[family-name:var(--font-mono)] text-sm">
                  {hook.url}
                </p>
                <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                  {hook.active && !hook.revoked_at ? "active" : "revoked"} ·{" "}
                  {(hook.events ?? []).join(", ")}
                  {hook.secret_prefix
                    ? ` · ${hook.secret_prefix}…${hook.secret_last_four}`
                    : ""}
                </p>
              </div>
              {hook.active && !hook.revoked_at && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={pending}
                  onClick={() => onRevoke(hook.id)}
                >
                  Revoke
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
