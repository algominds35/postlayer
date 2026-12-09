"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { maskApiKey } from "@/lib/api-keys";

export type ApiKeyRow = {
  id: string;
  name: string;
  key_prefix: string;
  key_last_four: string;
  created_at: string;
  last_used_at: string | null;
  revoked_at: string | null;
};

export function ApiKeysPanel({ initialKeys }: { initialKeys: ApiKeyRow[] }) {
  const router = useRouter();
  const [name, setName] = useState("Default");
  const [keys, setKeys] = useState(initialKeys);
  const [createdSecret, setCreatedSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function createKey(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setCreatedSecret(null);
    try {
      const res = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to create key");
      setCreatedSecret(data.key);
      setKeys((prev) => [data.record, ...prev]);
      setName("Default");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create key");
    } finally {
      setLoading(false);
    }
  }

  async function revokeKey(id: string) {
    setError(null);
    try {
      const res = await fetch(`/api/api-keys/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to revoke key");
      setKeys((prev) =>
        prev.map((k) =>
          k.id === id ? { ...k, revoked_at: data.record.revoked_at } : k,
        ),
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to revoke key");
    }
  }

  const active = keys.filter((k) => !k.revoked_at);
  const revoked = keys.filter((k) => k.revoked_at);

  return (
    <div className="space-y-8">
      <form
        onSubmit={createKey}
        className="flex flex-col gap-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6 sm:flex-row sm:items-end"
      >
        <div className="flex-1 space-y-2">
          <Label htmlFor="keyName">Key name</Label>
          <Input
            id="keyName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <Button type="submit" variant="accent" disabled={loading}>
          {loading ? "Creating…" : "Create API key"}
        </Button>
      </form>

      {createdSecret ? (
        <div className="rounded-lg border border-[var(--accent)] bg-[var(--accent-soft)] p-5">
          <p className="text-sm font-medium">Copy your key now</p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            This secret is shown once. We store only a SHA-256 hash.
          </p>
          <code className="mt-3 block overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 font-[family-name:var(--font-mono)] text-sm">
            {createdSecret}
          </code>
        </div>
      ) : null}

      {error ? (
        <p className="text-sm text-[var(--danger)]">{error}</p>
      ) : null}

      <section>
        <h2 className="font-medium">Active keys</h2>
        {active.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--muted-foreground)]">
            No active keys yet.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-[var(--border)] rounded-lg border border-[var(--border)]">
            {active.map((key) => (
              <li
                key={key.id}
                className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">{key.name}</p>
                  <p className="mt-1 font-[family-name:var(--font-mono)] text-xs text-[var(--muted-foreground)]">
                    {maskApiKey(key.key_prefix, key.key_last_four)}
                  </p>
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    Created {new Date(key.created_at).toLocaleString("en-GB", { timeZone: "Europe/Paris" })} Europe/Paris
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => revokeKey(key.id)}
                >
                  Revoke
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {revoked.length > 0 ? (
        <section>
          <h2 className="font-medium">Revoked</h2>
          <ul className="mt-4 space-y-2 text-sm text-[var(--muted-foreground)]">
            {revoked.map((key) => (
              <li key={key.id}>
                {key.name} · {maskApiKey(key.key_prefix, key.key_last_four)}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
