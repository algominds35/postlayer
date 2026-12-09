"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { buildUtmUrl } from "@/lib/tools/utm";

export function UtmBuilder() {
  const [url, setUrl] = useState("https://example.com/landing");
  const [source, setSource] = useState("instagram");
  const [medium, setMedium] = useState("social");
  const [campaign, setCampaign] = useState("spring_launch");
  const [content, setContent] = useState("carousel_a");
  const [term, setTerm] = useState("");
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () =>
      buildUtmUrl({
        url,
        source,
        medium,
        campaign,
        content,
        term,
      }),
    [url, source, medium, campaign, content, term],
  );

  async function copy() {
    if (!result.ok) return;
    try {
      await navigator.clipboard.writeText(result.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="space-y-4">
        <Labeled id="dest" label="Destination URL">
          <Input id="dest" value={url} onChange={(e) => setUrl(e.target.value)} />
        </Labeled>
        <Labeled id="source" label="utm_source">
          <Input
            id="source"
            value={source}
            onChange={(e) => setSource(e.target.value)}
          />
        </Labeled>
        <Labeled id="medium" label="utm_medium">
          <Input
            id="medium"
            value={medium}
            onChange={(e) => setMedium(e.target.value)}
          />
        </Labeled>
        <Labeled id="campaign" label="utm_campaign">
          <Input
            id="campaign"
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
          />
        </Labeled>
        <Labeled id="content" label="utm_content (optional)">
          <Input
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </Labeled>
        <Labeled id="term" label="utm_term (optional)">
          <Input
            id="term"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
        </Labeled>
      </div>

      <div className="rounded-md border border-[var(--border)] p-5">
        <h3 className="text-sm font-medium">Result</h3>
        {result.ok ? (
          <>
            <p className="mt-3 break-all font-[family-name:var(--font-mono)] text-sm text-[var(--foreground)]">
              {result.href}
            </p>
            <Button
              type="button"
              className="mt-4"
              variant="outline"
              size="sm"
              onClick={copy}
            >
              {copied ? "Copied" : "Copy URL"}
            </Button>
          </>
        ) : (
          <p className="mt-3 text-sm text-[var(--danger)]">{result.error}</p>
        )}
      </div>
    </div>
  );
}

function Labeled({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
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
