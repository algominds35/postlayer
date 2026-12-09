import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Supported platforms",
  description:
    "Live Meta Instagram and Facebook Page integrations. Other networks are coming soon — never simulated.",
  path: "/platforms",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Coverage"
      title="Supported platforms"
      description="Live Meta Instagram and Facebook Page OAuth + publishing. Other networks are coming soon — never simulated."
    >
      <ul className="grid gap-4 md:grid-cols-2">
        {[
          ["Instagram", "Live — Business/Creator image publish via Meta"],
          ["Facebook Pages", "Live — Page photo/feed publish via Meta"],
          ["X", "Coming soon"],
          ["LinkedIn", "Coming soon"],
          ["TikTok", "Coming soon"],
          ["YouTube", "Coming soon"],
          ["Pinterest", "Coming soon"],
          ["Threads", "Coming soon"],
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
