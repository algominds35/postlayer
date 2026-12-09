import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Integrations",
  description: "Designed to plug into SaaS products, internal tools, and AI agents through REST, webhooks, and MCP.",
  path: "/integrations",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Ecosystem"
      title="Integrations"
      description="Designed to plug into SaaS products, internal tools, and AI agents through REST, webhooks, and MCP."
    >
      <div className="space-y-8">
        {[
          ["REST API", "Versioned HTTP API with API-key auth. Reference shell available now; live endpoints land in Phase 3."],
          ["Webhooks", "Delivery stubs and dashboard routes ready for event subscriptions."],
          ["MCP server", "Agent-facing surface documented under /mcp — implementation follows the public API."],
          ["SDKs", "Official client libraries planned after OpenAPI stabilizes."],
        ].map(([title, copy]) => (
          <div key={title} className="max-w-2xl">
            <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">{title}</h2>
            <p className="mt-2 text-[var(--muted-foreground)]">{copy}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
