"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type WaitlistResponse = {
  ok?: boolean;
  persisted?: boolean;
  error?: string;
  message?: string;
};

export function WaitlistForm({ source = "waitlist" }: { source?: string }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [useCase, setUseCase] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("loading");
    setMessage(null);

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company: company || undefined,
          useCase: useCase || undefined,
          source,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as WaitlistResponse;

      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(
          data.message ??
            data.error ??
            "Could not join the waitlist. Try again shortly.",
        );
        return;
      }

      setStatus("done");
      setMessage(
        data.persisted
          ? "You're on the list. We'll email when beta access opens."
          : (data.message ??
            "Request received. Persistence needs Supabase — see DEPLOYMENT.md."),
      );
      setEmail("");
      setCompany("");
      setUseCase("");
    } catch {
      setStatus("error");
      setMessage("Network error. Check your connection and try again.");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-10 max-w-lg space-y-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6"
    >
      <div className="space-y-2">
        <Label htmlFor="waitlist-email">Work email</Label>
        <Input
          id="waitlist-email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="waitlist-company">Company (optional)</Label>
        <Input
          id="waitlist-company"
          type="text"
          autoComplete="organization"
          placeholder="Acme"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="waitlist-use-case">What are you building? (optional)</Label>
        <Input
          id="waitlist-use-case"
          type="text"
          placeholder="SaaS social scheduler, n8n workflows, agent tool…"
          value={useCase}
          onChange={(e) => setUseCase(e.target.value)}
        />
      </div>
      <Button
        type="submit"
        variant="accent"
        size="lg"
        disabled={status === "loading"}
        className="w-full sm:w-auto"
      >
        {status === "loading" ? "Joining…" : "Join beta waitlist"}
      </Button>
      {message ? (
        <p
          className={
            status === "error"
              ? "text-sm text-[var(--danger)]"
              : "text-sm text-[var(--muted-foreground)]"
          }
          role="status"
        >
          {message}
        </p>
      ) : (
        <p className="text-xs text-[var(--muted-foreground)]">
          PostLayer is not customer-ready Meta publishing yet. Waitlist is for
          early access after App Review — we never claim unapproved Graph access
          is live for the public.
        </p>
      )}
    </form>
  );
}
