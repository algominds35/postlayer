import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Changelog",
  description: "What shipped, when — starting with Phase 1 foundation.",
  path: "/changelog",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Releases"
      title="Changelog"
      description="What shipped, when — starting with Phase 1 foundation."
    >
      <ol className="space-y-8 border-l border-[var(--border)] pl-6">
        <li>
          <p className="text-sm text-[var(--muted-foreground)]">2026-12-09</p>
          <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl">Phase 1 foundation</h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">Marketing site, auth shell, database schema, dashboard navigation, and hashed API keys.</p>
        </li>
      </ol>
    </PageShell>
  );
}
