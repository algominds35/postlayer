"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  EXAMPLE_PUBLISH_PAYLOAD,
  parseAndValidatePublishJson,
} from "@/lib/tools/payload-validator";

const defaultJson = JSON.stringify(EXAMPLE_PUBLISH_PAYLOAD, null, 2);

export function PayloadValidator() {
  const [text, setText] = useState(defaultJson);
  const result = useMemo(() => parseAndValidatePublishJson(text), [text]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setText(defaultJson)}
        >
          Load example
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() =>
            setText(
              JSON.stringify(
                {
                  socialAccountIds: ["not-a-uuid"],
                  text: "x".repeat(5001),
                },
                null,
                2,
              ),
            )
          }
        >
          Load invalid sample
        </Button>
      </div>
      <label htmlFor="payload" className="text-sm font-medium">
        POST /v1/posts JSON body
      </label>
      <textarea
        id="payload"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={16}
        spellCheck={false}
        className="mt-2 w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 font-[family-name:var(--font-mono)] text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      />
      <div
        className={`rounded-md border p-4 text-sm ${
          result.ok
            ? "border-[color-mix(in_oklab,var(--success)_40%,var(--border))]"
            : "border-[color-mix(in_oklab,var(--danger)_40%,var(--border))]"
        }`}
      >
        {result.ok ? (
          <>
            <p className="font-medium text-[var(--success)]">Valid payload</p>
            <p className="mt-2 text-[var(--muted-foreground)]">
              Matches PostLayer’s create-post schema (socialAccountIds, text,
              mediaUrls, scheduledAt).
            </p>
          </>
        ) : (
          <>
            <p className="font-medium text-[var(--danger)]">Invalid payload</p>
            <ul className="mt-3 space-y-1 text-[var(--muted-foreground)]">
              {result.issues.map((issue) => (
                <li key={`${issue.path}:${issue.message}`}>
                  <span className="font-[family-name:var(--font-mono)] text-[var(--foreground)]">
                    {issue.path}
                  </span>
                  : {issue.message}
                </li>
              ))}
            </ul>
          </>
        )}
        {result.warnings.length > 0 ? (
          <ul className="mt-3 space-y-1 text-[var(--muted-foreground)]">
            {result.warnings.map((w) => (
              <li key={w}>Note: {w}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
