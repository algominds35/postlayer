import Link from "next/link";
import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Make integration guide",
  description:
    "Call PostLayer from Make.com with HTTP modules and webhooks using your API key. Native Make app is coming soon — bring your own today.",
  path: "/integrations/make",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Automation"
      title="Make integration guide"
      description="Bring-your-own HTTP modules against /api/v1. Native Make app: coming soon — not listed in the Make app store yet."
    >
      <div className="max-w-2xl space-y-6 text-[var(--muted-foreground)]">
        <p className="font-medium text-[var(--foreground)]">
          Status: BYO HTTP live · native Make app = coming soon
        </p>
        <section className="space-y-2">
          <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--foreground)]">
            Pattern
          </h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Make scenario → HTTP → Make a request →{" "}
              <code className="text-[var(--foreground)]">
                GET /api/v1/accounts
              </code>
            </li>
            <li>
              HTTP →{" "}
              <code className="text-[var(--foreground)]">POST /api/v1/posts</code>{" "}
              with Bearer API key + Idempotency-Key
            </li>
            <li>
              Optional: Custom webhook / Mailhook-style HTTPS URL registered in
              PostLayer webhooks; verify signature before branching
            </li>
          </ul>
        </section>
        <section className="space-y-2">
          <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--foreground)]">
            Consent & platforms
          </h2>
          <p>
            Meta Instagram/Facebook accounts are connected in the PostLayer
            dashboard (OAuth). Make only holds your PostLayer API key. No
            multi-network claims beyond what{" "}
            <Link href="/platforms" className="text-[var(--accent)] hover:underline">
              /platforms
            </Link>{" "}
            lists as live.
          </p>
        </section>
        <p>
          See also{" "}
          <Link href="/integrations/n8n" className="text-[var(--accent)] hover:underline">
            n8n
          </Link>
          ,{" "}
          <Link
            href="/integrations/zapier"
            className="text-[var(--accent)] hover:underline"
          >
            Zapier
          </Link>
          , and{" "}
          <Link href="/docs" className="text-[var(--accent)] hover:underline">
            API docs
          </Link>
          .
        </p>
      </div>
    </PageShell>
  );
}
