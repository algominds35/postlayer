"use client";

import { useState, useTransition } from "react";
import type { PublicSocialAccount } from "@/lib/social/accounts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function CreatePostForm({
  accounts,
}: {
  accounts: PublicSocialAccount[];
}) {
  const liveAccounts = accounts.filter(
    (a) =>
      a.status === "connected" &&
      (a.provider === "meta_instagram" || a.provider === "meta_facebook"),
  );

  const [socialAccountId, setSocialAccountId] = useState(liveAccounts[0]?.id ?? "");
  const [text, setText] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (liveAccounts.length === 0) {
    return (
      <p className="text-sm text-[var(--muted-foreground)]">
        Connect an Instagram or Facebook account first. Publishing will not run without a
        real connected account.
      </p>
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    startTransition(async () => {
      const payload: Record<string, unknown> = {
        socialAccountId,
        text: text || undefined,
        mediaUrls: mediaUrl ? [mediaUrl] : undefined,
      };
      if (scheduledAt) {
        const iso = new Date(scheduledAt).toISOString();
        payload.scheduledAt = iso;
      }

      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        errorMessage?: string;
        externalPostId?: string;
        permalink?: string;
        status?: string;
        postId?: string;
        scheduledAt?: string;
      };
      if (!res.ok || !json.success) {
        setError(json.errorMessage || "Publish failed");
        return;
      }
      if (json.status === "scheduled") {
        setResult(
          `Scheduled ${json.postId} for ${json.scheduledAt ?? scheduledAt}. Worker must be running to deliver.`,
        );
        return;
      }
      setResult(
        `Published ${json.externalPostId}${json.permalink ? ` — ${json.permalink}` : ""}`,
      );
    });
  }

  const selected = liveAccounts.find((a) => a.id === socialAccountId);

  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-5">
      <div className="space-y-2">
        <Label htmlFor="account">Account</Label>
        <select
          id="account"
          className="flex h-10 w-full rounded-md border border-[var(--border)] bg-transparent px-3 text-sm"
          value={socialAccountId}
          onChange={(e) => setSocialAccountId(e.target.value)}
        >
          {liveAccounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.display_name} ({a.provider})
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="text">Caption / message</Label>
        <textarea
          id="text"
          className="min-h-28 w-full rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write your post…"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="media">
          Public image URL
          {selected?.provider === "meta_instagram" ? " (required for Instagram)" : " (optional for Facebook)"}
        </Label>
        <Input
          id="media"
          value={mediaUrl}
          onChange={(e) => setMediaUrl(e.target.value)}
          placeholder="https://…"
        />
        <p className="text-xs text-[var(--muted-foreground)]">
          Meta fetches this URL server-side. Use an HTTPS asset (S3 public URL once storage is live).
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="schedule">Schedule (optional)</Label>
        <Input
          id="schedule"
          type="datetime-local"
          value={scheduledAt}
          onChange={(e) => setScheduledAt(e.target.value)}
        />
        <p className="text-xs text-[var(--muted-foreground)]">
          Leaves empty to publish immediately. Scheduled posts require the durable job worker
          (`npm run worker:scheduler` or cron on <code>/api/internal/jobs/process</code>).
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm">
          {error}
        </div>
      )}
      {result && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm">
          {result}
        </div>
      )}

      <Button type="submit" variant="accent" disabled={pending}>
        {pending ? "Working…" : scheduledAt ? "Schedule post" : "Publish now"}
      </Button>
    </form>
  );
}
