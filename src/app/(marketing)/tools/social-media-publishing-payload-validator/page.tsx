import { ToolShell } from "@/components/tools/tool-shell";
import { PayloadValidator } from "@/components/tools/payload-validator";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Social Media Publishing Payload Validator",
  description:
    "Validate PostLayer-style JSON for POST /v1/posts — socialAccountIds, text, mediaUrls, and scheduledAt — entirely in your browser.",
  path: "/tools/social-media-publishing-payload-validator",
});

export default function Page() {
  return (
    <ToolShell
      title="Social Media Publishing Payload Validator"
      description="Check a PostLayer-like publish payload before you call the API. Schema matches the live create-post body."
      examples={
        <pre className="overflow-x-auto rounded-md border border-[var(--border)] bg-[var(--muted)] p-4 font-[family-name:var(--font-mono)] text-xs">
{`{
  "socialAccountIds": ["00000000-0000-4000-8000-000000000001"],
  "text": "Ship once. Publish everywhere.",
  "mediaUrls": ["https://cdn.example.com/image.jpg"],
  "scheduledAt": "2026-12-10T15:00:00.000Z"
}`}
        </pre>
      }
      faqs={[
        {
          question: "Is this the real API schema?",
          answer:
            "Yes for the create body fields used by POST /v1/posts: socialAccountIds (UUIDs), optional text, mediaUrls, and scheduledAt.",
        },
        {
          question: "Does validation call PostLayer?",
          answer:
            "No. Parsing and Zod checks run locally. Auth, plan limits, and Graph publish still happen only on the API.",
        },
        {
          question: "What about Instagram vs Facebook rules?",
          answer:
            "This tool validates the unified PostLayer payload. Network-specific media rules are enforced at publish time for connected accounts.",
        },
      ]}
    >
      <PayloadValidator />
    </ToolShell>
  );
}
