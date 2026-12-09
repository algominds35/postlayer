import Link from "next/link";
import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "MCP server",
  description:
    "PostLayer ships a local MCP scaffold that wraps /api/v1 with your workspace API key. Not a hosted multi-agent product — Meta consent stays in the dashboard OAuth flow.",
  path: "/mcp",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Agents"
      title="MCP server"
      description="Local Model Context Protocol scaffold over the live REST API — architecture prep for agents, not a fake live multi-agent SaaS."
    >
      <div className="max-w-2xl space-y-4 text-[var(--muted-foreground)]">
        <p className="font-medium text-[var(--foreground)]">
          Scaffold available locally · hosted MCP product still on the roadmap
        </p>
        <p>
          The open-source entrypoint in{" "}
          <code className="text-[var(--foreground)]">packages/mcp-server</code>{" "}
          exposes tools that call{" "}
          <code className="text-[var(--foreground)]">/api/v1</code> with{" "}
          <strong className="font-medium text-[var(--foreground)]">
            your workspace API key
          </strong>
          . It does not use Meta app secrets and cannot skip Meta Login consent —
          connect Instagram/Facebook in the dashboard first.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <code className="text-[var(--foreground)]">list_accounts</code>,{" "}
            <code className="text-[var(--foreground)]">prepare_post</code>,{" "}
            <code className="text-[var(--foreground)]">publish_post</code>{" "}
            (requires <code className="text-[var(--foreground)]">approved</code>
            ), <code className="text-[var(--foreground)]">schedule_post</code>,{" "}
            <code className="text-[var(--foreground)]">get_post_status</code>
          </li>
          <li>Same platform scope as REST today: Meta Instagram + Facebook Pages</li>
          <li>
            Run:{" "}
            <code className="text-[var(--foreground)]">
              POSTLAYER_API_KEY=… npm run mcp
            </code>
          </li>
        </ul>
        <p>
          Full notes:{" "}
          <Link href="/docs/mcp" className="text-[var(--accent)] hover:underline">
            MCP docs
          </Link>
          ,{" "}
          <Link
            href="/social-media-mcp-server"
            className="text-[var(--accent)] hover:underline"
          >
            Social Media MCP Server
          </Link>
          , and{" "}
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
