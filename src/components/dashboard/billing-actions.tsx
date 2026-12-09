"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { PaidPlanId } from "@/lib/stripe/env";

export function CheckoutButton({
  planId,
  label,
  disabled,
}: {
  planId: PaidPlanId;
  label: string;
  disabled?: boolean;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const data = (await res.json()) as {
        url?: string;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setError(data.message ?? data.error ?? "Checkout unavailable");
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Checkout request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-1">
      <Button
        type="button"
        variant="accent"
        size="sm"
        disabled={disabled || loading}
        onClick={onClick}
      >
        {loading ? "Redirecting…" : label}
      </Button>
      {error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      ) : null}
    </div>
  );
}

export function PortalButton({ disabled }: { disabled?: boolean }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onClick() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const data = (await res.json()) as {
        url?: string;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setError(data.message ?? data.error ?? "Portal unavailable");
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Portal request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-1">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled || loading}
        onClick={onClick}
      >
        {loading ? "Opening…" : "Manage billing"}
      </Button>
      {error ? (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      ) : null}
    </div>
  );
}
