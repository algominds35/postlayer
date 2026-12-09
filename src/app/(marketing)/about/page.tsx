import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "About PostLayer",
  description: "Premium developer-first social media infrastructure. One API for every social network — starting with real Meta integrations, not demos.",
  path: "/about",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Company"
      title="About PostLayer"
      description="Premium developer-first social media infrastructure. One API for every social network — starting with real Meta integrations, not demos."
    >
      <div className="max-w-2xl space-y-4 text-[var(--muted-foreground)]">
        <p>PostLayer exists for teams who need social publishing as infrastructure: SaaS products, agency platforms, and AI agents that must publish reliably with clear limits and auditability.</p>
        <p>We prioritize original DX, honest empty states, and production-ready foundations over fake social proof.</p>
      </div>
    </PageShell>
  );
}
