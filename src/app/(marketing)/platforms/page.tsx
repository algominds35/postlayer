import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Supported platforms",
  description: "Phase 1 ships the product shell. Live OAuth and publishing start with Meta (Instagram + Facebook) in Phase 2 — never simulated.",
  path: "/platforms",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Coverage"
      title="Supported platforms"
      description="Phase 1 ships the product shell. Live OAuth and publishing start with Meta (Instagram + Facebook) in Phase 2 — never simulated."
    >
      <ul className="grid gap-4 md:grid-cols-2">
        {[
          ["Instagram", "Business/Creator publishing via Meta — Phase 2"],
          ["Facebook Pages", "Page publishing via Meta — Phase 2"],
          ["X", "Planned after Meta App Review"],
          ["LinkedIn", "Planned"],
          ["TikTok", "Planned"],
          ["YouTube", "Planned"],
          ["Pinterest", "Planned"],
          ["Threads", "Planned"],
        ].map(([name, status]) => (
          <li key={name} className="flex items-baseline justify-between border-b border-[var(--border)] py-4">
            <span className="font-medium">{name}</span>
            <span className="text-sm text-[var(--muted-foreground)]">{status}</span>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
