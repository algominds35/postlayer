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
      <div className="max-w-2xl space-y-6 text-sm text-[var(--muted-foreground)]">
        <p>
          By creating a PostLayer account or calling the API you agree to use the service lawfully
          and in compliance with Meta Platform Terms, Instagram Platform Policies, Facebook Pages
          policies, and any other network you connect. Have counsel finalize these terms for your
          legal entity before public launch.
        </p>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">The service</h2>
          <p>
            PostLayer is publishing infrastructure: you connect social accounts you control, submit
            content you have rights to publish, and PostLayer delivers that content through official
            APIs. We do not guarantee acceptance or ranking on third-party networks. Failed publishes
            return errors; we do not invent successful delivery.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">Accounts &amp; API keys</h2>
          <p>
            You are responsible for safeguarding dashboard credentials and API keys. Keys are hashed
            at rest; compromised keys should be revoked immediately in the dashboard. Workspace data
            is isolated per membership and API key ownership.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">Acceptable use</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>No spam, malware, deceptive engagement, or unauthorized posting.</li>
            <li>No attempts to bypass rate limits, scrape, or abuse Meta Graph quotas.</li>
            <li>No use of PostLayer to request permissions unrelated to publishing you authorize.</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">Plans &amp; limits</h2>
          <p>
            Plans include configurable usage limits. Exceeding limits may throttle or reject
            requests. Enterprise terms are negotiated separately. Paid plans use Stripe Checkout
            and the Customer Portal when Stripe is configured; unpaid workspaces remain on Free.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">Privacy</h2>
          <p>
            See our{" "}
            <a className="text-[var(--accent)] hover:underline" href="/privacy">
              Privacy Policy
            </a>{" "}
            and{" "}
            <a className="text-[var(--accent)] hover:underline" href="/data-deletion">
              Data deletion
            </a>{" "}
            instructions.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">Contact</h2>
          <p>
            Questions:{" "}
            <a className="text-[var(--accent)] hover:underline" href="mailto:privacy@postlayer.dev">
              privacy@postlayer.dev
            </a>
            .
          </p>
        </section>
      </div>
    </PageShell>
  );
}
