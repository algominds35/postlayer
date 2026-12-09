"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { buildPublishRequests } from "@/lib/tools/request-generator";

export function RequestGenerator() {
  const [baseUrl, setBaseUrl] = useState("http://localhost:3000/api");
  const [apiKey, setApiKey] = useState("pl_live_YOUR_KEY");
  const [accountId, setAccountId] = useState(
    "00000000-0000-4000-8000-000000000001",
  );
  const [text, setText] = useState("Hello from PostLayer");
  const [mediaUrl, setMediaUrl] = useState(
    "https://cdn.example.com/image.jpg",
  );
  const [scheduledAt, setScheduledAt] = useState("");
  const [copied, setCopied] = useState<"curl" | "js" | null>(null);

  const generated = useMemo(
    () =>
      buildPublishRequests({
        baseUrl,
        apiKey,
        socialAccountIds: [accountId],
        text,
        mediaUrls: mediaUrl ? [mediaUrl] : [],
        scheduledAt: scheduledAt || undefined,
      }),
    [baseUrl, apiKey, accountId, text, mediaUrl, scheduledAt],
  );

  async function copy(kind: "curl" | "js") {
    const value = kind === "curl" ? generated.curl : generated.javascript;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <Field label="API base URL" id="base">
          <Input
            id="base"
            value={baseUrl}
            onChange={(e) => setBaseUrl(e.target.value)}
          />
        </Field>
        <Field label="API key (placeholder OK)" id="key">
          <Input
            id="key"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
          />
        </Field>
        <Field label="socialAccountIds[0] (UUID)" id="account">
          <Input
            id="account"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
          />
        </Field>
        <Field label="text" id="text">
          <textarea
            id="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            className="w-full rounded-md border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </Field>
        <Field label="mediaUrls[0]" id="media">
          <Input
            id="media"
            value={mediaUrl}
            onChange={(e) => setMediaUrl(e.target.value)}
          />
        </Field>
        <Field label="scheduledAt (optional ISO-8601)" id="when">
          <Input
            id="when"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            placeholder="2026-12-10T15:00:00.000Z"
          />
        </Field>
      </div>

      <div className="space-y-6">
        <Snippet
          title="curl"
          code={generated.curl}
          onCopy={() => copy("curl")}
          copied={copied === "curl"}
        />
        <Snippet
          title="JavaScript (fetch)"
          code={generated.javascript}
          onCopy={() => copy("js")}
          copied={copied === "js"}
        />
      </div>
    </div>
  );
}

function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function Snippet({
  title,
  code,
  onCopy,
  copied,
}: {
  title: string;
  code: string;
  onCopy: () => void;
  copied: boolean;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium">{title}</h3>
        <Button type="button" size="sm" variant="outline" onClick={onCopy}>
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--muted)] p-4 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[var(--foreground)]">
        {code}
      </pre>
    </div>
  );
}
