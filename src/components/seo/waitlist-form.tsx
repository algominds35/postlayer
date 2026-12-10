"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type WaitlistResponse = {
  ok?: boolean;
  persisted?: boolean;
  error?: string;
  message?: string;
};

type WaitlistFormProps = {
  source?: string;
  /** full = email + optional fields; compact = hero/CTA email row */
  variant?: "full" | "compact";
  /** Prefix for input ids when multiple forms can mount */
  idPrefix?: string;
  className?: string;
};

export function WaitlistForm({
  source = "waitlist",
  variant = "full",
  idPrefix = "waitlist",
  className,
}: WaitlistFormProps) {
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

  const emailId = `${idPrefix}-email`;
  const companyId = `${idPrefix}-company`;
  const useCaseId = `${idPrefix}-use-case`;

  if (variant === "compact") {
    return (
      <form
        onSubmit={onSubmit}
        className={cn("w-full max-w-xl space-y-3", className)}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <Label htmlFor={emailId} className="sr-only">
            Work email
          </Label>
          <Input
            id={emailId}
            type="email"
            required
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-11 flex-1 bg-[var(--surface)] sm:min-w-[16rem]"
          />
          <Button
            type="submit"
            variant="accent"
            size="lg"
            disabled={status === "loading"}
            className="shrink-0"
          >
            {status === "loading" ? "Joining…" : "Join early access"}
          </Button>
        </div>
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
            Beta / early access updates only — Meta App Review is not claimed
            complete.{" "}
            <Link
              href="/waitlist"
              className="underline underline-offset-2 hover:text-[var(--foreground)]"
            >
              Full waitlist details
            </Link>
          </p>
        )}
      </form>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className={cn(
        "mt-10 max-w-lg space-y-5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6",
        className,
      )}
    >
      <div className="space-y-2">
        <Label htmlFor={emailId}>Work email</Label>
        <Input
          id={emailId}
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={companyId}>Company (optional)</Label>
        <Input
          id={companyId}
          type="text"
          autoComplete="organization"
          placeholder="Acme"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={useCaseId}>What are you building? (optional)</Label>
        <Input
          id={useCaseId}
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
