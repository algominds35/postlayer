import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Features",
  description: "One API to connect accounts, publish content, schedule posts, and inspect delivery — built for product teams and agents.",
  path: "/features",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Product"
      title="Features"
      description="One API to connect accounts, publish content, schedule posts, and inspect delivery — built for product teams and agents."
    >
      <div className="grid gap-8 md:grid-cols-2">
        {[
          ["Unified publishing", "Send one payload and fan out to connected social accounts through a versioned REST API."],
          ["Scheduling foundation", "Schema and dashboard routes ready for durable job workers in Phase 2–3."],
          ["Workspace-first multiplayer", "Workspaces, memberships, and role-aware settings from day one."],
          ["API keys with hashing", "Create, list, and revoke keys. Secrets are hashed at rest — shown once on create."],
          ["Honest empty states", "Connected accounts, calendars, and analytics stay empty until real providers ship."],
          ["Adapter-ready core", "A modular social adapters folder is reserved for Meta and future networks."],
        ].map(([title, copy]) => (
          <div key={title} className="border-t border-[var(--border)] pt-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">{title}</h2>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">{copy}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
