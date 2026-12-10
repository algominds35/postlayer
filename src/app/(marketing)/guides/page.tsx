import Link from "next/link";
import {
  BreadcrumbJsonLd,
  Breadcrumbs,
} from "@/components/seo/breadcrumbs";
import { AvailabilityBadge } from "@/components/seo/availability-badge";
import { createMetadata } from "@/lib/seo";
import { featuredLandings, seoLandings } from "@/config/seo-landings";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = createMetadata({
  title: "SEO Guides & API Landings",
  description:
    "PostLayer guides for social media APIs, Instagram Graph publishing, n8n automation, AI agents, MCP, webhooks, scheduling, and fair competitor alternatives — with honest availability badges.",
  path: "/guides",
});

const crumbs = [
  { href: "/", label: "Home" },
  { label: "Guides" },
];

export default function GuidesHubPage() {
  const featured = featuredLandings();
  const rest = seoLandings.filter((l) => !l.featured);

  return (
    <>
      <BreadcrumbJsonLd items={crumbs} />
      <div className="mx-auto max-w-6xl px-6 py-20">
        <Breadcrumbs items={crumbs} />
        <p className="mb-3 text-sm font-medium tracking-wide text-[var(--accent)]">
          Learn
        </p>
        <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-4xl tracking-tight md:text-5xl">
          SEO guides & API landings
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-[var(--muted-foreground)]">
          Technical pages for developers evaluating a unified social media API.
          Every page states what is live (Instagram + Facebook via Meta), what is
          coming soon, and what remains roadmap — including Meta App Review
          limits.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/waitlist"
            className={cn(buttonVariants({ variant: "accent", size: "lg" }))}
          >
            Join beta waitlist
          </Link>
          <Link
            href="/docs"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            Documentation
          </Link>
        </div>

        <section className="mt-16">
          <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tight">
            Featured
          </h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {featured.map((landing) => (
              <li
                key={landing.slug}
                className="border-t border-[var(--border)] pt-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <AvailabilityBadge status={landing.status} />
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {landing.eyebrow}
                  </span>
                </div>
                <Link
                  href={landing.path}
                  className="mt-2 block font-medium text-[var(--foreground)] transition-colors hover:text-[var(--accent)]"
                >
                  {landing.title}
                </Link>
                <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                  {landing.description}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {rest.length ? (
          <section className="mt-16">
            <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tight">
              More platform pages
            </h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {rest.map((landing) => (
                <li key={landing.slug}>
                  <Link
                    href={landing.path}
                    className="text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                  >
                    {landing.title}{" "}
                    <span className="opacity-60">
                      ({landing.status.replace("_", " ")})
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="mt-16 border-t border-[var(--border)] pt-10">
          <h2 className="text-sm font-medium">Also useful</h2>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--muted-foreground)]">
            <li>
              <Link href="/tools" className="hover:text-[var(--accent)]">
                Free tools
              </Link>
            </li>
            <li>
              <Link href="/platforms" className="hover:text-[var(--accent)]">
                Platforms
              </Link>
            </li>
            <li>
              <Link href="/integrations" className="hover:text-[var(--accent)]">
                Integrations
              </Link>
            </li>
            <li>
              <Link href="/mcp" className="hover:text-[var(--accent)]">
                MCP overview
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-[var(--accent)]">
                Pricing
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
