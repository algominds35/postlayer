import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Privacy Policy",
  description: "How PostLayer handles account, workspace, and connected-network data.",
  path: "/privacy",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Legal"
      title="Privacy Policy"
      description="How PostLayer handles account, workspace, and connected-network data."
    >
      <div className="prose-muted max-w-2xl space-y-6 text-sm text-[var(--muted-foreground)]">
        <p>
          PostLayer (“we”, “us”) provides social publishing infrastructure. This policy describes
          what we collect when you use the website, dashboard, and API. Have counsel finalize this
          text for your production legal entity before public launch; the substance below matches
          how the product is built today.
        </p>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">What we collect</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>Account email and authentication data (via Supabase Auth).</li>
            <li>Workspace metadata (name, plan, membership).</li>
            <li>
              Connected social account metadata (provider, display name, external account ids) and
              OAuth access tokens required to publish on your behalf. Tokens are stored{" "}
              <strong className="font-medium text-[var(--foreground)]">encrypted at rest</strong>{" "}
              (AES-256-GCM).
            </li>
            <li>
              API keys (stored as SHA-256 hashes; plaintext shown once at creation), request logs
              (path, status, hashed IP), and optional webhook endpoint URLs with encrypted signing
              secrets.
            </li>
            <li>
              Content you submit for publishing (captions, media URLs) and delivery outcomes from
              Meta Graph APIs.
            </li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">How we use data</h2>
          <p>
            We process data only to operate PostLayer: authenticate users, connect social accounts,
            publish or schedule posts you authorize, enforce plan limits, deliver webhooks you
            configure, and respond to security or compliance events (including Meta deauthorize and
            data-deletion callbacks).
          </p>
          <p>We do not sell personal data. We do not scrape public social content for resale.</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">
            Meta / Facebook &amp; Instagram
          </h2>
          <p>
            When you connect Instagram professional accounts or Facebook Pages, Meta provides tokens
            and profile identifiers subject to Meta’s Platform Terms. PostLayer requests only the
            permissions needed to list your Pages/IG accounts and publish content you submit. You
            can disconnect accounts in the dashboard; Meta users can also remove the app from
            Facebook → Settings → Apps and Websites (deauthorize) or request data deletion.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">Retention &amp; deletion</h2>
          <p>
            See{" "}
            <a className="text-[var(--accent)] hover:underline" href="/data-deletion">
              Data deletion
            </a>{" "}
            for user-initiated and Meta-initiated deletion. Status for Meta confirmation codes:{" "}
            <a className="text-[var(--accent)] hover:underline" href="/data-deletion/status">
              /data-deletion/status
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">Contact</h2>
          <p>
            Privacy requests:{" "}
            <a className="text-[var(--accent)] hover:underline" href="mailto:privacy@postlayer.dev">
              privacy@postlayer.dev
            </a>
            . Replace with your production contact before App Review if different.
          </p>
        </section>
      </div>
    </PageShell>
  );
}
