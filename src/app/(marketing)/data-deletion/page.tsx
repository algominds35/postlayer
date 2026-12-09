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
        <p>To delete your account and workspace data, email <a className="text-[var(--accent)] hover:underline" href="mailto:privacy@postlayer.dev">privacy@postlayer.dev</a> from the address on the account.</p>
        <p>We will remove profile, membership, API keys, and stored tokens associated with your workspace, subject to legal retention requirements.</p>
        <p>Meta platform data deletion callbacks will be wired when Meta OAuth ships in Phase 2.</p>
      </div>
    </PageShell>
  );
}
