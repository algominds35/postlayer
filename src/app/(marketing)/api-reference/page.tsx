import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "API reference",
  description: "OpenAPI-oriented reference shell. Live versioned endpoints arrive in Phase 3 — this page documents the intended surface.",
  path: "/api-reference",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Reference"
      title="API reference"
      description="OpenAPI-oriented reference shell. Live versioned endpoints arrive in Phase 3 — this page documents the intended surface."
    >
      <div className="overflow-hidden rounded-lg border border-[var(--border)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-[var(--muted)] text-[var(--muted-foreground)]">
            <tr>
              <th className="px-4 py-3 font-medium">Method</th>
              <th className="px-4 py-3 font-medium">Path</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["GET", "/v1/health", "Planned"],
              ["GET", "/v1/accounts", "Phase 2"],
              ["POST", "/v1/posts", "Phase 3"],
              ["GET", "/v1/posts/{id}", "Phase 3"],
              ["POST", "/v1/media", "Phase 2+"],
              ["GET", "/v1/analytics", "Later"],
            ].map(([method, path, status]) => (
              <tr key={path} className="border-t border-[var(--border)]">
                <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-[var(--accent)]">{method}</td>
                <td className="px-4 py-3 font-[family-name:var(--font-mono)]">{path}</td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">{status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}
