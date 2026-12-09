"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

export type SelectableAccount = {
  externalAccountId: string;
  displayName: string;
  pageName: string;
  avatarUrl: string | null;
};

export function AccountSelectForm({
  sessionId,
  provider,
  accounts,
}: {
  sessionId: string;
  provider: string;
  accounts: SelectableAccount[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(
    accounts.map((a) => a.externalAccountId),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle(id: string) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (selected.length === 0) {
      setError("Select at least one account.");
      return;
    }
    startTransition(async () => {
      const res = await fetch("/api/oauth/meta/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, externalAccountIds: selected }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error || "Failed to save accounts");
        return;
      }
      router.push("/dashboard/accounts?notice=connected");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <p className="text-sm text-[var(--muted-foreground)]">
        Provider: <span className="text-[var(--foreground)]">{provider}</span>. Select
        which Page / Instagram business accounts to connect. Tokens are stored encrypted.
      </p>

      {error && (
        <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {accounts.map((account) => (
          <li key={account.externalAccountId} className="flex items-start gap-3 py-4">
            <input
              id={account.externalAccountId}
              type="checkbox"
              className="mt-1"
              checked={selected.includes(account.externalAccountId)}
              onChange={() => toggle(account.externalAccountId)}
            />
            <label htmlFor={account.externalAccountId} className="cursor-pointer">
              <span className="font-medium">{account.displayName}</span>
              <span className="mt-1 block text-xs text-[var(--muted-foreground)]">
                Page: {account.pageName} · ID {account.externalAccountId}
              </span>
            </label>
          </li>
        ))}
      </ul>

      <Button type="submit" variant="accent" disabled={pending}>
        {pending ? "Saving…" : "Connect selected"}
      </Button>
    </form>
  );
}
