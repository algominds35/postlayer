import { ToolShell } from "@/components/tools/tool-shell";
import { InstagramPreview } from "@/components/tools/instagram-preview";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Instagram Post Preview",
  description:
    "Free client-side Instagram post preview for captions and image URLs. Plan content before publishing with PostLayer’s Instagram posting API.",
  path: "/tools/instagram-post-preview",
});

export default function Page() {
  return (
    <ToolShell
      title="Instagram Post Preview"
      description="Sketch how a caption and image read in a simple feed-style card. Preview only — not an official Instagram UI and not a publish action."
      examples={
        <ul className="space-y-2 text-sm text-[var(--muted-foreground)]">
          <li>Paste a public HTTPS image URL and a caption under 2,200 characters.</li>
          <li>
            Use this for layout planning, then publish for real via the Instagram
            posting API.
          </li>
        </ul>
      }
      faqs={[
        {
          question: "Does this post to Instagram?",
          answer:
            "No. Everything stays in your browser. Live Instagram Business/Creator publishing uses PostLayer + Meta OAuth.",
        },
        {
          question: "Why might my image not load?",
          answer:
            "The browser must be allowed to fetch the URL (CORS/hotlink policies). Broken or private URLs show a placeholder.",
        },
        {
          question: "Is the layout pixel-perfect?",
          answer:
            "No — it is an approximate planning aid so you can iterate on caption length and visual crop.",
        },
      ]}
    >
      <InstagramPreview />
    </ToolShell>
  );
}
