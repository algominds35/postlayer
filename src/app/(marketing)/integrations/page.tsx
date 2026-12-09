import Link from "next/link";
import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Integrations",
  description:
    "Plug PostLayer into products and automations via REST, webhooks, a local MCP scaffold, SDK stubs, and bring-your-own n8n/Make/Zapier HTTP patterns.",
  path: "/integrations",
});

const items: Array<{ title: string; copy: string; href?: string }> = [
  {
    title: "REST API",
    copy: "Versioned /api/v1 with hashed workspace API keys, OpenAPI, scheduling, and honest Meta publish errors.",
    href: "/docs",
  },
  {
    title: "Webhooks",
    copy: "Subscribe to delivery events; verify HMAC signatures. Pair with automation tools via HTTPS callbacks.",
    href: "/docs/webhooks",
  },
  {
    title: "MCP server",
    copy: "Local stdio scaffold wrapping /v1 with your API key. Hosted multi-agent MCP remains roadmap — not a live product claim.",
    href: "/mcp",
  },
  {
    title: "SDKs",
    copy: "Thin JS and Python stubs under packages/sdk-js and packages/sdk-python. Not published to npm/PyPI yet.",
    href: "/docs/examples",
  },
  {
    title: "n8n",
    copy: "Bring-your-own HTTP Request + webhooks. No native PostLayer node in the n8n app store yet.",
    href: "/integrations/n8n",
  },
  {
    title: "Make",
    copy: "HTTP modules + optional webhooks. Native Make app: coming soon / bring your own.",
    href: "/integrations/make",
  },
  {
    title: "Zapier",
    copy: "Webhooks by Zapier + Code/HTTP steps today. Native Zapier app: not submitted — coming soon.",
    href: "/integrations/zapier",
  },
];

export default function Page() {
  return (
    <PageShell
      eyebrow="Ecosystem"
      title="Integrations"
      description="Designed to plug into SaaS products, internal tools, and AI agents through REST, webhooks, and an honest MCP/automation roadmap."
    >
      <div className="space-y-8">
        {items.map(({ title, copy, href }) => (
          <div key={title} className="max-w-2xl">
            <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
              {href ? (
                <Link href={href} className="hover:text-[var(--accent)]">
                  {title}
                </Link>
              ) : (
                title
              )}
            </h2>
            <p className="mt-2 text-[var(--muted-foreground)]">{copy}</p>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
