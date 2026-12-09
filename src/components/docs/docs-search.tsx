"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { DocSection } from "@/lib/docs/content";
import { Input } from "@/components/ui/input";

export function DocsSearch({ sections }: { sections: DocSection[] }) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections.filter((s) => {
      const hay = [s.title, s.summary, s.body, ...s.keywords]
        .join(" ")
        .toLowerCase();
      return q.split(/\s+/).every((part) => hay.includes(part));
    });
  }, [query, sections]);

  return (
    <div className="space-y-4">
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search docs…"
        aria-label="Search documentation"
      />
      <ul className="space-y-2">
        {results.map((section) => (
          <li key={section.slug}>
            <Link
              href={`/docs/${section.slug}`}
              className="block rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-3 hover:border-[var(--accent)]"
            >
              <p className="font-medium">{section.title}</p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                {section.summary}
              </p>
            </Link>
          </li>
        ))}
        {results.length === 0 && (
          <li className="text-sm text-[var(--muted-foreground)]">
            No matching sections.
          </li>
        )}
      </ul>
    </div>
  );
}
