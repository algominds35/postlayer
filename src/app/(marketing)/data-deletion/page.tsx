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
      description="How to delete PostLayer account data and Meta-linked tokens."
    >
      <div className="max-w-2xl space-y-6 text-sm text-[var(--muted-foreground)]">
        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">
            Delete your PostLayer account
          </h2>
          <p>
            Email{" "}
            <a className="text-[var(--accent)] hover:underline" href="mailto:privacy@postlayer.dev">
              privacy@postlayer.dev
            </a>{" "}
            from the address on the account. We will remove profile, membership, API keys, stored
            social tokens, posts metadata we hold, and webhook configurations associated with your
            workspace, subject to legal retention requirements (e.g. short-lived security logs).
          </p>
          <p>
            You can disconnect individual social accounts anytime in{" "}
            <strong className="font-medium text-[var(--foreground)]">
              Dashboard → Connected Accounts
            </strong>
            , which clears encrypted tokens for that account.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">
            Meta Apps and Websites deletion
          </h2>
          <p>
            Facebook users can remove PostLayer from{" "}
            <strong className="font-medium text-[var(--foreground)]">
              Facebook → Settings → Apps and Websites
            </strong>
            . That flow may:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Call our deauthorize callback (
              <code className="font-[family-name:var(--font-mono)] text-xs">
                /api/meta/deauthorize
              </code>
              ) to revoke stored Meta tokens for the app-scoped user id.
            </li>
            <li>
              Call our data deletion callback (
              <code className="font-[family-name:var(--font-mono)] text-xs">
                /api/meta/data-deletion
              </code>
              ), which verifies Meta&apos;s <code className="text-xs">signed_request</code>, clears
              tokens, and returns a confirmation code.
            </li>
          </ul>
          <p>
            Check deletion status with the confirmation code at{" "}
            <a className="text-[var(--accent)] hover:underline" href="/data-deletion/status">
              /data-deletion/status
            </a>
            .
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-medium text-[var(--foreground)]">What we cannot delete</h2>
          <p>
            Content already published to Instagram or Facebook remains on those platforms under
            Meta&apos;s control. Delete or archive posts there directly if needed.
          </p>
        </section>
      </div>
    </PageShell>
  );
}
