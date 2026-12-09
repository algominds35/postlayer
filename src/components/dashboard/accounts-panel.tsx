"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { PlatformDefinition } from "@/config/platforms";
import type { PublicSocialAccount } from "@/lib/social/accounts";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function AccountsPanel({
  platforms,
  accounts,
  metaConfigured,
  encryptionConfigured,
  error,
  notice,
}: {
  platforms: PlatformDefinition[];
  accounts: PublicSocialAccount[];
  metaConfigured: boolean;
  encryptionConfigured: boolean;
  error?: string;
  notice?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [actionError, setActionError] = useState<string | null>(null);

  function disconnect(id: string) {
    setActionError(null);
    startTransition(async () => {
      const res = await fetch(`/api/accounts/${id}/disconnect`, { method: "POST" });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setActionError(json.error || "Disconnect failed");
        return;
      }
      router.refresh();
    });
  }

  const connected = accounts.filter((a) => a.status === "connected");

  return (
    <div className="space-y-8">
      {(error || actionError) && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          {error || actionError}
        </div>
      )}
      {notice && (
        <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted-foreground)]">
          {notice}
        </div>
      )}

      {(!metaConfigured || !encryptionConfigured) && (
        <div className="rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted-foreground)]">
          {!metaConfigured && (
            <p>
              Meta OAuth is not configured. Set{" "}
              <code className="font-[family-name:var(--font-mono)] text-xs">META_APP_ID</code>,{" "}
              <code className="font-[family-name:var(--font-mono)] text-xs">META_APP_SECRET</code>, and{" "}
              <code className="font-[family-name:var(--font-mono)] text-xs">META_OAUTH_REDIRECT_URI</code>.
            </p>
          )}
          {!encryptionConfigured && (
            <p className="mt-1">
              Token encryption requires{" "}
              <code className="font-[family-name:var(--font-mono)] text-xs">TOKEN_ENCRYPTION_KEY</code>.
            </p>
          )}
          <p className="mt-2 text-xs">Connect will not invent success without these credentials.</p>
        </div>
      )}

      <section className="space-y-4">
        <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
          Connected
        </h2>
        {connected.length === 0 ? (
          <p className="text-sm text-[var(--muted-foreground)]">
            No accounts connected yet. Use a live provider below to start a real Meta OAuth flow.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {connected.map((account) => (
              <li
                key={account.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4"
              >
                <div>
                  <p className="font-medium">{account.display_name}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {account.provider} · {account.external_account_id}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/api/oauth/meta/start?provider=${account.provider}&reconnect=${account.id}`}
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  >
                    Reconnect
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={pending}
                    onClick={() => disconnect(account.id)}
                  >
                    Disconnect
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
          Providers
        </h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {platforms.map((platform) => {
            const live = platform.availability === "live";
            const canConnect =
              live &&
              metaConfigured &&
              encryptionConfigured &&
              Boolean(platform.connectPath);

            return (
              <li
                key={platform.id}
                className="flex flex-col justify-between gap-3 border-b border-[var(--border)] py-4 md:border md:rounded-lg md:border-[var(--border)] md:px-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{platform.name}</p>
                    <Badge>{live ? "Live" : "Coming soon"}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                    {platform.description}
                  </p>
                </div>
                {live ? (
                  canConnect ? (
                    <Link
                      href={platform.connectPath!}
                      className={cn(buttonVariants({ variant: "accent", size: "sm" }), "w-fit")}
                    >
                      Connect
                    </Link>
                  ) : (
                    <Button type="button" size="sm" variant="outline" disabled>
                      Connect unavailable
                    </Button>
                  )
                ) : (
                  <Button type="button" size="sm" variant="ghost" disabled>
                    Coming soon
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
