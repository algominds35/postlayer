import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "API reference",
  description:
    "PostLayer /v1 endpoints — accounts, media, publish, schedule, status, history, cancel, analytics, webhooks.",
  path: "/api-reference",
});

const endpoints = [
  ["GET", "/api/v1/health", "Public health + config checks"],
  ["GET", "/api/v1/openapi.json", "OpenAPI 3.1 document"],
  ["GET", "/api/v1/accounts", "List connected accounts"],
  ["GET", "/api/v1/accounts/{id}", "Get account"],
  ["DELETE", "/api/v1/accounts/{id}", "Disconnect account"],
  ["GET", "/api/v1/media", "Media requirements / S3 status"],
  ["POST", "/api/v1/media", "Request upload (honest 501 until SigV4)"],
  ["GET", "/api/v1/posts", "Post history"],
  ["POST", "/api/v1/posts", "Immediate or scheduled publish"],
  ["GET", "/api/v1/posts/{id}", "Post status + targets"],
  ["POST", "/api/v1/posts/{id}/cancel", "Cancel scheduled post"],
  ["GET", "/api/v1/analytics", "Meta insights when supported"],
  ["GET", "/api/v1/webhooks", "List webhooks"],
  ["POST", "/api/v1/webhooks", "Create webhook (secret once)"],
  ["GET", "/api/v1/webhooks/{id}", "Webhook + deliveries"],
  ["DELETE", "/api/v1/webhooks/{id}", "Revoke webhook"],
  ["POST", "/api/internal/jobs/process", "Scheduler worker (SCHEDULER_SECRET)"],
] as const;

export default function Page() {
  return (
    <PageShell
      eyebrow="Reference"
      title="API reference"
      description="Versioned REST surface under /api/v1. Authenticate with a hashed workspace API key. Machine-readable OpenAPI is served live."
    >
      <p className="mb-6 text-sm text-[var(--muted-foreground)]">
        OpenAPI:{" "}
        <a className="text-[var(--accent)] hover:underline" href="/api/v1/openapi.json">
          /api/v1/openapi.json
        </a>{" "}
        · Guides:{" "}
        <a className="text-[var(--accent)] hover:underline" href="/docs">
          /docs
        </a>
      </p>
      <div className="overflow-hidden rounded-lg border border-[var(--border)]">
        <table className="w-full text-left text-sm">
          <thead className="bg-[var(--muted)] text-[var(--muted-foreground)]">
            <tr>
              <th className="px-4 py-3 font-medium">Method</th>
              <th className="px-4 py-3 font-medium">Path</th>
              <th className="px-4 py-3 font-medium">Notes</th>
            </tr>
          </thead>
          <tbody>
            {endpoints.map(([method, path, notes]) => (
              <tr key={`${method}-${path}`} className="border-t border-[var(--border)]">
                <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-[var(--accent)]">
                  {method}
                </td>
                <td className="px-4 py-3 font-[family-name:var(--font-mono)] text-xs sm:text-sm">
                  {path}
                </td>
                <td className="px-4 py-3 text-[var(--muted-foreground)]">{notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageShell>
  );
}
