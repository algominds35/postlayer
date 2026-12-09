import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Free tools",
  description: "A directory for developer utilities (link previews, caption length checks, Open Graph inspectors). Tools will be added as self-contained utilities — not fake growth widgets.",
  path: "/tools",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Directory"
      title="Free tools"
      description="A directory for developer utilities (link previews, caption length checks, Open Graph inspectors). Tools will be added as self-contained utilities — not fake growth widgets."
    >
      <div className="rounded-lg border border-dashed border-[var(--border)] p-8 text-sm text-[var(--muted-foreground)]">
        No tools published yet. This directory is ready for Phase 5 utilities.
      </div>
    </PageShell>
  );
}
