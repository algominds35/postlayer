import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Terms of Service",
  description: "Terms governing use of the PostLayer API and dashboard.",
  path: "/terms",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Terms of Service"
      description="Terms governing use of the PostLayer API and dashboard."
    >
      <div className="max-w-2xl space-y-4 text-sm text-[var(--muted-foreground)]">
        <p>By creating an account you agree to use PostLayer in compliance with applicable law and each social network&apos;s platform policies.</p>
        <p>Plans include configurable usage limits. Exceeding limits may throttle or reject requests. Enterprise terms are negotiated separately.</p>
        <p>This is a Phase 1 placeholder suitable for review — have counsel finalize before public launch.</p>
      </div>
    </PageShell>
  );
}
