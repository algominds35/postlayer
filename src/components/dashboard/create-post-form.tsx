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
      const res = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          socialAccountId,
          text: text || undefined,
          mediaUrls: mediaUrl ? [mediaUrl] : undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        errorMessage?: string;
        externalPostId?: string;
        permalink?: string;
      };
      if (!res.ok || !json.success) {
        setError(json.errorMessage || "Publish failed");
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
        {pending ? "Publishing…" : "Publish now"}
      </Button>
    </form>
  );
}
