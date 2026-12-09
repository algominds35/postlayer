import { ToolShell } from "@/components/tools/tool-shell";
import { RequestGenerator } from "@/components/tools/request-generator";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Social Media API Request Generator",
  description:
    "Generate curl and JavaScript fetch snippets for PostLayer’s POST /v1/posts social media API — publish or schedule Instagram and Facebook posts.",
  path: "/tools/social-media-api-request-generator",
});

export default function Page() {
  return (
    <ToolShell
      title="Social Media API Request Generator"
      description="Build ready-to-copy curl and JavaScript for POST /v1/posts. Swap in your API key and connected account UUIDs when you are ready."
      examples={
        <ul className="space-y-2 text-sm text-[var(--muted-foreground)]">
          <li>
            Local default base URL: <code>http://localhost:3000/api</code> →{" "}
            <code>/v1/posts</code>.
          </li>
          <li>
            Add <code>scheduledAt</code> as an ISO-8601 timestamp to schedule
            instead of publishing immediately.
          </li>
        </ul>
      }
      faqs={[
        {
          question: "Which networks can these requests publish to?",
          answer:
            "Today PostLayer publishes to Instagram and Facebook Pages via Meta for connected accounts. Other networks are coming soon.",
        },
        {
          question: "Where do socialAccountIds come from?",
          answer:
            "From GET /v1/accounts after you connect accounts in the dashboard. IDs are UUIDs scoped to your workspace.",
        },
        {
          question: "Is my API key sent anywhere from this page?",
          answer:
            "No. Snippets are generated locally. Only copy them into your own terminal or app when you intend to call the API.",
        },
      ]}
    >
      <RequestGenerator />
    </ToolShell>
  );
}
