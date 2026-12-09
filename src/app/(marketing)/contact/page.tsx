import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Contact",
  description: "Sales, support, and security inquiries.",
  path: "/contact",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Reach us"
      title="Contact"
      description="Sales, support, and security inquiries."
    >
      <div className="max-w-xl space-y-4 text-[var(--muted-foreground)]">
        <p>Email: <a className="text-[var(--accent)] hover:underline" href="mailto:hello@postlayer.dev">hello@postlayer.dev</a></p>
        <p>For Enterprise limits and contracts, include your expected account volume and monthly publish rate.</p>
        <p className="text-sm">This contact page is informational in Phase 1 — wire a ticketing provider when production email is ready.</p>
      </div>
    </PageShell>
  );
}
