import Link from "next/link";
import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Supported platforms",
  description:
    "Live Meta Instagram and Facebook Page integrations. Other networks are coming soon — never simulated.",
  path: "/platforms",
});

const platforms: {
  name: string;
  status: string;
  href?: string;
}[] = [
  {
    name: "Instagram",
    status: "Live — Business/Creator image publish via Meta",
    href: "/instagram-posting-api",
  },
  {
    name: "Facebook Pages",
    status: "Live — Page photo/feed publish via Meta",
    href: "/facebook-posting-api",
  },
  { name: "X", status: "Coming soon" },
  {
    name: "LinkedIn",
    status: "Coming soon",
    href: "/linkedin-posting-api",
  },
  {
    name: "TikTok",
    status: "Coming soon",
    href: "/tiktok-posting-api",
  },
  {
    name: "YouTube",
    status: "Coming soon",
    href: "/youtube-upload-api",
  },
  { name: "Pinterest", status: "Coming soon" },
  { name: "Threads", status: "Coming soon" },
];

export default function Page() {
  return (
    <PageShell
      eyebrow="Coverage"
      title="Supported platforms"
      description="Live Meta Instagram and Facebook Page OAuth + publishing. Other networks are coming soon — never simulated."
    >
      <ul className="grid gap-4 md:grid-cols-2">
        {platforms.map((row) => (
          <li
            key={row.name}
            className="flex items-baseline justify-between gap-4 border-b border-[var(--border)] py-4"
          >
            <span className="font-medium">
              {row.href ? (
                <Link
                  href={row.href}
                  className="transition-colors hover:text-[var(--accent)]"
                >
                  {row.name}
                </Link>
              ) : (
                row.name
              )}
            </span>
            <span className="text-right text-sm text-[var(--muted-foreground)]">
              {row.status}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-sm text-[var(--muted-foreground)]">
        See also the{" "}
        <Link href="/social-media-api" className="text-[var(--accent)] hover:underline">
          Social Media API
        </Link>{" "}
        overview and{" "}
        <Link href="/tools" className="text-[var(--accent)] hover:underline">
          free tools
        </Link>
        .
      </p>
    </PageShell>
  );
}
