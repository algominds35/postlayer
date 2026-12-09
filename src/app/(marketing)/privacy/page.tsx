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
      <div className="prose-muted max-w-2xl space-y-4 text-sm text-[var(--muted-foreground)]">
        <p>We collect account email, workspace metadata, and (in later phases) OAuth tokens required to publish on your behalf. Tokens are stored encrypted; API keys are hashed.</p>
        <p>We do not sell personal data. Connected social data is processed only to provide the service you configure.</p>
        <p>Contact privacy@postlayer.dev for data requests. See also <a className="text-[var(--accent)] hover:underline" href="/data-deletion">Data deletion</a>.</p>
      </div>
    </PageShell>
  );
}
