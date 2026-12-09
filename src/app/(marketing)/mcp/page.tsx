import Link from "next/link";
import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "MCP server",
  description:
    "PostLayer’s MCP server is on the roadmap. Agents can use the live REST API today; MCP will wrap the same authenticated controls when implemented — not a live MCP product yet.",
  path: "/mcp",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Agents"
      title="MCP server"
      description="PostLayer’s MCP server is on the roadmap. Agents can use the live REST API today; MCP will wrap the same authenticated controls when implemented."
    >
      <div className="max-w-2xl space-y-4 text-[var(--muted-foreground)]">
        <p className="font-medium text-[var(--foreground)]">
          Roadmap — not a live MCP product yet.
        </p>
        <p>
          Expected tools include listing connected accounts, creating posts,
          checking publish status, and reading usage — each backed by real
          backend state, never simulated success.
        </p>
        <p>
          Until MCP ships, use the versioned REST API. See the{" "}
          <Link
            href="/social-media-mcp-server"
            className="text-[var(--accent)] hover:underline"
          >
            Social Media MCP Server
          </Link>{" "}
          landing and{" "}
          <Link
            href="/social-media-api-for-ai-agents"
            className="text-[var(--accent)] hover:underline"
          >
            Social Media API for AI Agents
          </Link>
          .
        </p>
      </div>
    </PageShell>
  );
}
