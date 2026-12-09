import { ToolShell } from "@/components/tools/tool-shell";
import { UtmBuilder } from "@/components/tools/utm-builder";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "UTM Link Builder",
  description:
    "Free UTM link builder for utm_source, utm_medium, utm_campaign, utm_content, and utm_term. Build campaign URLs in your browser.",
  path: "/tools/utm-link-builder",
});

export default function Page() {
  return (
    <ToolShell
      title="UTM Link Builder"
      description="Compose campaign URLs with standard UTM parameters. Useful before you put links in captions you publish via PostLayer."
      examples={
        <ul className="space-y-2 text-sm text-[var(--muted-foreground)]">
          <li>
            Example:{" "}
            <code className="break-all">
              https://example.com/landing?utm_source=instagram&utm_medium=social&utm_campaign=spring_launch
            </code>
          </li>
          <li>
            Keep source/medium/campaign consistent so analytics stay comparable.
          </li>
        </ul>
      }
      faqs={[
        {
          question: "Does PostLayer track these UTMs?",
          answer:
            "UTM parameters are for your analytics stack (GA, ads platforms, etc.). PostLayer publishes the link text/media you send — it does not rewrite campaign params.",
        },
        {
          question: "Which fields are required?",
          answer:
            "Destination URL, utm_source, utm_medium, and utm_campaign. Content and term are optional.",
        },
        {
          question: "Can I use this with scheduled posts?",
          answer:
            "Yes — build the URL here, paste it into your caption, then schedule with POST /v1/posts.",
        },
      ]}
    >
      <UtmBuilder />
    </ToolShell>
  );
}
