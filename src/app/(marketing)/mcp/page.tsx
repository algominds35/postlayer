import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "MCP server",
  description: "PostLayer will expose an MCP server so agents can connect accounts and publish through the same controls as the REST API.",
  path: "/mcp",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Agents"
      title="MCP server"
      description="PostLayer will expose an MCP server so agents can connect accounts and publish through the same controls as the REST API."
    >
      <div className="max-w-2xl space-y-4 text-[var(--muted-foreground)]">
        <p>Phase 1 documents the intent and reserves product surface. Implementation follows authenticated API keys and workspace scoping.</p>
        <p>Expected tools include listing connected accounts, creating posts, checking publish status, and reading usage — each backed by real backend state, never simulated success.</p>
      </div>
    </PageShell>
  );
}
