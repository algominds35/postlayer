import Link from "next/link";
import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "n8n integration guide",
  description:
    "Use PostLayer from n8n with HTTP Request nodes and webhooks — bring your own API key. No native n8n community node required; app-store listing not claimed.",
  path: "/integrations/n8n",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Automation"
      title="n8n integration guide"
      description="Bring-your-own HTTP + webhook patterns. Honest status: works today via generic nodes; no proprietary PostLayer n8n app in a store."
    >
      <div className="max-w-2xl space-y-6 text-[var(--muted-foreground)]">
        <p className="font-medium text-[var(--foreground)]">
          Status: live via HTTP Request · native node = not shipped
        </p>
        <section className="space-y-2">
          <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--foreground)]">
            1. API key auth
          </h2>
          <p>
            Create a workspace key in the dashboard. In n8n, set header{" "}
            <code className="text-[var(--foreground)]">
              Authorization: Bearer pl_live_…
            </code>{" "}
            (or <code className="text-[var(--foreground)]">X-Api-Key</code>).
            Never store Meta app secrets in n8n — connect IG/FB in PostLayer
            first.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--foreground)]">
            2. Publish / schedule
          </h2>
          <p>
            HTTP Request →{" "}
            <code className="text-[var(--foreground)]">POST /api/v1/posts</code>{" "}
            with JSON body (
            <code className="text-[var(--foreground)]">socialAccountIds</code>,{" "}
            <code className="text-[var(--foreground)]">text</code>,{" "}
            <code className="text-[var(--foreground)]">mediaUrls</code>, optional{" "}
            <code className="text-[var(--foreground)]">scheduledAt</code>). Add{" "}
            <code className="text-[var(--foreground)]">Idempotency-Key</code> for
            safe retries.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-[family-name:var(--font-display)] text-xl text-[var(--foreground)]">
            3. Webhooks into n8n
          </h2>
          <p>
            Register a PostLayer webhook pointing at an n8n Webhook trigger URL.
            Verify the HMAC signature (
            <Link href="/docs/webhooks" className="text-[var(--accent)] hover:underline">
              webhooks docs
            </Link>
            ) before acting on delivery events.
          </p>
        </section>
        <p>
          SEO landing:{" "}
          <Link
            href="/social-media-api-for-n8n"
            className="text-[var(--accent)] hover:underline"
          >
            Social Media API for n8n
          </Link>
          . Related:{" "}
          <Link href="/integrations/make" className="text-[var(--accent)] hover:underline">
            Make
          </Link>
          ,{" "}
          <Link
            href="/integrations/zapier"
            className="text-[var(--accent)] hover:underline"
          >
            Zapier
          </Link>
          .
        </p>
      </div>
    </PageShell>
  );
}
