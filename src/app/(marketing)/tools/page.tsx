import Link from "next/link";
import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";
import { freeTools } from "@/config/tools";

export const metadata = createMetadata({
  title: "Free social media tools",
  description:
    "Free browser-side social media tools: character counter, payload validator, Instagram preview, API request generator, and UTM link builder. No registration required.",
  path: "/tools",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Directory"
      title="Free tools"
      description="Browser-side utilities for captions, payloads, previews, API snippets, and campaign links. No account required — and no fake growth widgets."
    >
      <ul className="grid gap-6 md:grid-cols-2">
        {freeTools.map((tool) => (
          <li key={tool.slug} className="border-t border-[var(--border)] pt-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
              <Link
                href={tool.path}
                className="transition-colors hover:text-[var(--accent)]"
              >
                {tool.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              {tool.description}
            </p>
            <Link
              href={tool.path}
              className="mt-4 inline-block text-sm font-medium text-[var(--accent)] hover:underline"
            >
              Open tool
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
