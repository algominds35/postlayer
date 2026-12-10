import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { AvailabilityBadge } from "@/components/seo/availability-badge";
import {
  BreadcrumbJsonLd,
  Breadcrumbs,
  type Crumb,
} from "@/components/seo/breadcrumbs";
import { FaqJsonLd, SeoFaq } from "@/components/seo/seo-faq";
import { freeTools } from "@/config/tools";
import {
  seoLandings,
  type SeoLanding,
  landingByPath,
} from "@/config/seo-landings";
import { absoluteUrl, cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

function resolveRelated(path: string): { href: string; label: string } {
  const match = landingByPath(path);
  if (match) return { href: match.path, label: match.title };
  const labels: Record<string, string> = {
    "/docs": "Documentation",
    "/docs/quickstart": "Quickstart",
    "/docs/scheduling": "Scheduling docs",
    "/docs/authentication": "Authentication",
    "/docs/account-connection": "Account connection",
    "/docs/examples": "Examples",
    "/docs/webhooks": "Webhooks docs",
    "/docs/mcp": "MCP docs",
    "/platforms": "Platforms",
    "/pricing": "Pricing",
    "/mcp": "MCP overview",
    "/integrations/n8n": "n8n integration guide",
    "/integrations/make": "Make integration guide",
    "/integrations/zapier": "Zapier integration guide",
    "/changelog": "Changelog",
    "/api-reference": "API reference",
    "/tools": "Free tools",
    "/guides": "SEO guides hub",
    "/contact": "Contact",
    "/waitlist": "Beta waitlist",
  };
  if (labels[path]) return { href: path, label: labels[path] };
  const tool = freeTools.find((t) => t.path === path);
  if (tool) return { href: tool.path, label: tool.title };
  return { href: path, label: path };
}

function landingCrumbs(landing: SeoLanding): Crumb[] {
  const crumbs: Crumb[] = [
    { href: "/", label: "Home" },
    { href: "/guides", label: "Guides" },
  ];
  if (landing.path.startsWith("/alternatives/")) {
    crumbs.push({ href: "/alternatives/social-media-publishing-apis", label: "Alternatives" });
  }
  crumbs.push({ label: landing.title });
  return crumbs;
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

export function SeoLandingPage({
  landing,
  children,
}: {
  landing: SeoLanding;
  children?: React.ReactNode;
}) {
  const crumbs = landingCrumbs(landing);
  const related = landing.relatedPaths
    .map(resolveRelated)
    .filter(
      (item, index, arr) =>
        arr.findIndex((x) => x.href === item.href) === index,
    );

  const otherLandings = seoLandings
    .filter((l) => l.slug !== landing.slug && l.featured)
    .slice(0, 10);

  return (
    <>
      <SeoLandingJsonLd landing={landing} />
      <BreadcrumbJsonLd items={crumbs} />
      {landing.faqs?.length ? (
        <FaqJsonLd items={landing.faqs} path={landing.path} />
      ) : null}

      <div className="mx-auto max-w-6xl px-6 py-20">
        <Breadcrumbs items={crumbs} />

        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-medium tracking-wide text-[var(--accent)]">
            {landing.eyebrow}
          </p>
          <AvailabilityBadge status={landing.status} />
        </div>

        <h1 className="mt-3 max-w-3xl font-[family-name:var(--font-display)] text-4xl tracking-tight md:text-5xl">
          {landing.h1}
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-[var(--muted-foreground)]">
          {landing.description}
        </p>
        <p className="mt-4 max-w-2xl text-sm font-medium text-[var(--muted-foreground)]">
          {landing.statusLabel}
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          {landing.slug === "waitlist" ? null : (
            <Link
              href="/waitlist"
              className={cn(buttonVariants({ variant: "accent", size: "lg" }))}
            >
              Join beta waitlist
            </Link>
          )}
          <Link
            href="/register"
            className={cn(
              buttonVariants({
                variant: landing.slug === "waitlist" ? "accent" : "outline",
                size: "lg",
              }),
            )}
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

        {landing.caveats?.length ? (
          <aside className="mt-10 max-w-2xl rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 px-5 py-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
              Honesty markers
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-[var(--muted-foreground)]">
              {landing.caveats.map((caveat) => (
                <li key={caveat}>— {caveat}</li>
              ))}
            </ul>
          </aside>
        ) : null}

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

        {landing.sections?.map((section) => (
          <section key={section.heading} className="mt-14 max-w-2xl">
            <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tight">
              {section.heading}
            </h2>
            <div className="mt-4 space-y-3 text-[var(--muted-foreground)]">
              {section.paragraphs.map((p) => (
                <p key={p.slice(0, 48)} className="leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
            {section.bullets?.length ? (
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[var(--muted-foreground)]">
                {section.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        {landing.comparison ? (
          <section className="mt-14">
            <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tight">
              Comparison
            </h2>
            <p className="mt-2 text-sm text-[var(--muted-foreground)]">
              {landing.comparison.caption}
            </p>
            <div className="mt-6 overflow-x-auto rounded-lg border border-[var(--border)]">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[var(--muted)]/50 text-[var(--foreground)]">
                  <tr>
                    {landing.comparison.headers.map((h) => (
                      <th key={h} className="px-4 py-3 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {landing.comparison.rows.map((row) => (
                    <tr
                      key={row.join("|")}
                      className="border-t border-[var(--border)]"
                    >
                      {row.map((cell, i) => (
                        <td
                          key={`${row[0]}-${i}`}
                          className="px-4 py-3 align-top text-[var(--muted-foreground)]"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {landing.codeSample ? (
          <section className="mt-14 max-w-3xl">
            <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tight">
              {landing.codeSample.title}
            </h2>
            <pre className="mt-4 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--muted)]/40 p-4 font-[family-name:var(--font-mono)] text-xs leading-relaxed text-[var(--foreground)]">
              <code>{landing.codeSample.code}</code>
            </pre>
          </section>
        ) : null}

        {children}

        {landing.faqs?.length ? <SeoFaq items={landing.faqs} /> : null}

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
                  <span className="ml-2 text-xs opacity-70">
                    ({item.status.replace("_", " ")})
                  </span>
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/guides"
                className="text-sm text-[var(--accent)] transition-colors hover:underline"
              >
                Browse all guides →
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
