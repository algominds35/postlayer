import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Data deletion",
  description: "Request deletion of your PostLayer account and associated workspace data.",
  path: "/data-deletion",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Privacy"
      title="Data deletion"
      description="Request deletion of your PostLayer account and associated workspace data."
    >
      <div className="max-w-2xl space-y-4 text-sm text-[var(--muted-foreground)]">
        <p>
          To delete your PostLayer account and workspace data, email{" "}
          <a className="text-[var(--accent)] hover:underline" href="mailto:privacy@postlayer.dev">
            privacy@postlayer.dev
          </a>{" "}
          from the address on the account.
        </p>
        <p>
          We will remove profile, membership, API keys, and stored tokens associated with your
          workspace, subject to legal retention requirements.
        </p>
        <p>
          Meta users can also request deletion from Facebook → Settings → Apps and Websites. That
          flow hits our signed data-deletion callback (
          <code className="font-[family-name:var(--font-mono)] text-xs">
            /api/meta/data-deletion
          </code>
          ) and returns a confirmation code. Check status at{" "}
          <a className="text-[var(--accent)] hover:underline" href="/data-deletion/status">
            /data-deletion/status
          </a>
          .
        </p>
      </div>
    </PageShell>
  );
}
