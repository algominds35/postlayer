import Link from "next/link";
import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Zapier integration guide",
  description:
    "Use PostLayer with Zapier via Webhooks by Zapier and HTTP/Code steps. Native Zapier app has not been submitted — coming soon / bring your own.",
  path: "/integrations/zapier",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Automation"
      title="Zapier integration guide"
      description="Bring-your-own Webhooks + HTTP today. App Store submission for a native Zapier app is out of scope for this phase — marked coming soon."
    >
      <div className="max-w-2xl space-y-6 text-[var(--muted-foreground)]">
        <p className="font-medium text-[var(--foreground)]">
          Status: BYO webhooks/HTTP · native Zapier app = coming soon (not submitted)
        </p>
        <section className="space-y-2">
          <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--foreground)]">
            Outbound (Zap → PostLayer)
          </h2>
          <p>
            Use Webhooks by Zapier (POST) or Code by Zapier to call{" "}
            <code className="text-[var(--foreground)]">/api/v1/posts</code> with
            your workspace API key. Map Zap fields into{" "}
            <code className="text-[var(--foreground)]">text</code> /{" "}
            <code className="text-[var(--foreground)]">mediaUrls</code> / account
            UUIDs from a prior{" "}
            <code className="text-[var(--foreground)]">GET /api/v1/accounts</code>{" "}
            step.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--foreground)]">
            Inbound (PostLayer → Zap)
          </h2>
          <p>
            Create a Catch Hook URL in Zapier, register it as a PostLayer
            webhook, and verify the signing secret before continuing the Zap.
            Details:{" "}
            <Link href="/docs/webhooks" className="text-[var(--accent)] hover:underline">
              /docs/webhooks
            </Link>
            .
          </p>
        </section>
        <p>
          Related guides:{" "}
          <Link href="/integrations/n8n" className="text-[var(--accent)] hover:underline">
            n8n
          </Link>
          ,{" "}
          <Link href="/integrations/make" className="text-[var(--accent)] hover:underline">
            Make
          </Link>
          . Product surface:{" "}
          <Link href="/integrations" className="text-[var(--accent)] hover:underline">
            /integrations
          </Link>
          .
        </p>
      </div>
    </PageShell>
  );
}
