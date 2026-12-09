"use client";

import { useState } from "react";
import {
  PLATFORM_CHARACTER_LIMITS,
  checkPlatformLimits,
  countGraphemes,
} from "@/lib/tools/character-limits";

export function CharacterCounter() {
  const [text, setText] = useState(
    "Ship once. Publish everywhere — with honest platform limits.",
  );
  const length = countGraphemes(text);
  const checks = checkPlatformLimits(text);

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div>
        <label
          htmlFor="caption"
          className="text-sm font-medium text-[var(--foreground)]"
        >
          Caption or bio text
        </label>
        <textarea
          id="caption"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          className="mt-2 w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        />
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          {length} grapheme{length === 1 ? "" : "s"}
        </p>
      </div>
      <div className="space-y-3">
        {checks.map((row) => (
          <div
            key={row.id}
            className="rounded-md border border-[var(--border)] p-3"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium">{row.name}</span>
              <span
                className={
                  row.ok
                    ? "text-xs text-[var(--muted-foreground)]"
                    : "text-xs text-[var(--danger)]"
                }
              >
                {row.length}/{row.limit}
                {row.ok ? "" : ` (−${row.overBy})`}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--muted)]">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, row.ratio * 100)}%`,
                  background: row.ok
                    ? "var(--accent)"
                    : "var(--danger)",
                }}
              />
            </div>
          </div>
        ))}
        <p className="text-xs text-[var(--muted-foreground)]">
          Limits reflect common public platform rules (
          {PLATFORM_CHARACTER_LIMITS.length} networks/fields). Always re-check
          provider docs before launch.
        </p>
      </div>
    </div>
  );
}
