import Link from "next/link";
import { siteConfig } from "@/config/site";
import { marketingFooter } from "@/config/navigation";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-[var(--border)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <p className="font-[family-name:var(--font-display)] text-lg tracking-tight">
            {siteConfig.name}
          </p>
          <p className="mt-3 max-w-xs text-sm text-[var(--muted-foreground)]">
            {siteConfig.tagline}
          </p>
        </div>
        {(
          [
            ["Product", marketingFooter.product],
            ["Developers", marketingFooter.developers],
            ["Company", marketingFooter.company],
          ] as const
        ).map(([title, links]) => (
          <div key={title}>
            <p className="text-sm font-medium text-[var(--foreground)]">{title}</p>
            <ul className="mt-4 space-y-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-xs text-[var(--muted-foreground)]">
          <p>© 2026 {siteConfig.name}</p>
          <p>Built for developers, SaaS companies, and AI agents.</p>
        </div>
      </div>
    </footer>
  );
}
