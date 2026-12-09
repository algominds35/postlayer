import { ToolShell } from "@/components/tools/tool-shell";
import { CharacterCounter } from "@/components/tools/character-counter";
import { createMetadata } from "@/lib/seo";
import { PLATFORM_CHARACTER_LIMITS } from "@/lib/tools/character-limits";

export const metadata = createMetadata({
  title: "Social Media Character Counter",
  description:
    "Free multi-platform social media character counter for Instagram, Facebook, X, LinkedIn, TikTok, YouTube, Threads, and Pinterest. Runs in your browser.",
  path: "/tools/social-media-character-counter",
});

export default function Page() {
  return (
    <ToolShell
      title="Social Media Character Counter"
      description="Paste a caption or bio and see remaining characters across major social platforms — grapheme-aware and client-side."
      examples={
        <ul className="space-y-3 text-sm text-[var(--muted-foreground)]">
          <li>
            Instagram caption limit:{" "}
            {PLATFORM_CHARACTER_LIMITS.find((p) => p.id === "instagram_caption")
              ?.limit}{" "}
            characters.
          </li>
          <li>X posts: 280. LinkedIn posts: 3,000. TikTok captions: 2,200.</li>
          <li>
            Try a long product launch blurb to see which networks overflow first.
          </li>
        </ul>
      }
      faqs={[
        {
          question: "Does this post anywhere?",
          answer:
            "No. It only counts text in your browser. Publishing to Instagram or Facebook requires a PostLayer API key.",
        },
        {
          question: "Are limits exact?",
          answer:
            "They mirror commonly documented public limits. Providers can change rules; verify against official docs for production.",
        },
        {
          question: "Why graphemes?",
          answer:
            "Emoji and combined characters often count as one user-visible character. We approximate that with Intl.Segmenter when available.",
        },
      ]}
    >
      <CharacterCounter />
    </ToolShell>
  );
}
