"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function WorkspaceSettingsForm({
  workspaceId,
  initialName,
  slug,
  role,
}: {
  workspaceId: string;
  initialName: string;
  slug: string;
  role: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const canEdit = role === "owner" || role === "admin";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit) return;
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workspaceId, name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Update failed");
      setStatus("Saved");
      router.refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6"
    >
      <div className="space-y-2">
        <Label htmlFor="name">Workspace name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={!canEdit}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" value={slug} disabled readOnly />
        <p className="text-xs text-[var(--muted-foreground)]">
          Slugs are assigned at creation and are stable identifiers.
        </p>
      </div>
      {status ? (
        <p className="text-sm text-[var(--muted-foreground)]">{status}</p>
      ) : null}
      <Button type="submit" variant="accent" disabled={!canEdit || loading}>
        {loading ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
