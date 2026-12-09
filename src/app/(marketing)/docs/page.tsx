import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Developer documentation",
  description: "Documentation shell for authentication, workspaces, publishing, scheduling, and webhooks. Deep guides expand as the API ships.",
  path: "/docs",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Docs"
      title="Developer documentation"
      description="Documentation shell for authentication, workspaces, publishing, scheduling, and webhooks. Deep guides expand as the API ships."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {[
          ["Quickstart", "Create a workspace, mint an API key, and call the health endpoint."],
          ["Authentication", "Email/password via Supabase Auth for the dashboard; API keys for programmatic access."],
          ["Concepts", "Workspaces, memberships, connected accounts, posts, and media."],
          ["Errors", "Structured error codes and retry guidance (Phase 3)."],
        ].map(([title, copy]) => (
          <div key={title} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-medium">{title}</h2>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">{copy}</p>
          </div>
        ))}
      </div>
      <p className="mt-8 text-sm text-[var(--muted-foreground)]">
        See also the <a className="text-[var(--accent)] hover:underline" href="/api-reference">API reference</a>.
      </p>
    </PageShell>
  );
}
