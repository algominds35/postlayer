import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { freeTools } from "@/config/tools";
import {
  seoLandings,
  type SeoLanding,
  landingByPath,
} from "@/config/seo-landings";
import { absoluteUrl, cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

function statusTone(status: SeoLanding["status"]) {
  if (status === "live") return "text-[var(--success)]";
  if (status === "coming_soon") return "text-[var(--muted-foreground)]";
  return "text-[var(--accent)]";
}

export function SeoLandingJsonLd({ landing }: { landing: SeoLanding }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${landing.title} · ${siteConfig.name}`,
    description: landing.description,
    url: absoluteUrl(landing.path),
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: absoluteUrl("/"),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function SeoLandingPage({ landing }: { landing: SeoLanding }) {
  const related = landing.relatedPaths
    .map((path) => {
      const match = landingByPath(path);
      if (match) return { href: match.path, label: match.title };
      if (path === "/docs") return { href: path, label: "Documentation" };
      if (path === "/docs/quickstart")
        return { href: path, label: "Quickstart" };
      if (path === "/docs/scheduling")
        return { href: path, label: "Scheduling docs" };
      if (path === "/docs/authentication")
        return { href: path, label: "Authentication" };
      if (path === "/docs/account-connection")
        return { href: path, label: "Account connection" };
      if (path === "/docs/examples") return { href: path, label: "Examples" };
      if (path === "/platforms") return { href: path, label: "Platforms" };
      if (path === "/pricing") return { href: path, label: "Pricing" };
      if (path === "/mcp") return { href: path, label: "MCP overview" };
      if (path === "/docs/mcp") return { href: path, label: "MCP docs" };
      if (path === "/integrations/n8n")
        return { href: path, label: "n8n integration guide" };
      if (path === "/integrations/make")
        return { href: path, label: "Make integration guide" };
      if (path === "/integrations/zapier")
        return { href: path, label: "Zapier integration guide" };
      if (path === "/changelog") return { href: path, label: "Changelog" };
      if (path === "/api-reference")
        return { href: path, label: "API reference" };
      if (path === "/tools") return { href: path, label: "Free tools" };
      const tool = freeTools.find((t) => t.path === path);
      if (tool) return { href: tool.path, label: tool.title };
      return { href: path, label: path };
    })
    .filter((item, index, arr) =>
      arr.findIndex((x) => x.href === item.href) === index,
    );

  const otherLandings = seoLandings
    .filter((l) => l.slug !== landing.slug)
    .slice(0, 8);

  return (
    <>
      <SeoLandingJsonLd landing={landing} />
      <div className="mx-auto max-w-6xl px-6 py-20">
        <p className="mb-3 text-sm font-medium tracking-wide text-[var(--accent)]">
          {landing.eyebrow}
        </p>
        <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-4xl tracking-tight md:text-5xl">
          {landing.h1}
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-[var(--muted-foreground)]">
          {landing.description}
        </p>
        <p className={cn("mt-4 text-sm font-medium", statusTone(landing.status))}>
          {landing.statusLabel}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/register"
            className={cn(buttonVariants({ variant: "accent", size: "lg" }))}
          >
            Get API Key
          </Link>
          <Link
            href="/docs"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            Read the Docs
          </Link>
        </div>

        <ul className="mt-14 max-w-2xl space-y-4">
          {landing.bullets.map((bullet) => (
            <li
              key={bullet}
              className="border-t border-[var(--border)] pt-4 text-[var(--muted-foreground)]"
            >
              {bullet}
            </li>
          ))}
        </ul>

        <section className="mt-16">
          <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tight">
            Related
          </h2>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
            {related.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--accent)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 border-t border-[var(--border)] pt-10">
          <h2 className="text-sm font-medium">More SEO guides</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {otherLandings.map((item) => (
              <li key={item.slug}>
                <Link
                  href={item.path}
                  className="text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
