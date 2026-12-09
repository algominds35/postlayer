import Link from "next/link";
import { docSections } from "@/lib/docs/content";

export default function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-12 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)]">
          Documentation
        </p>
        <nav className="mt-4 space-y-1">
          <Link
            href="/docs"
            className="block rounded-md px-2 py-1.5 text-sm hover:bg-[var(--muted)]"
          >
            Overview
          </Link>
          {docSections.map((section) => (
            <Link
              key={section.slug}
              href={`/docs/${section.slug}`}
              className="block rounded-md px-2 py-1.5 text-sm text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
            >
              {section.title}
            </Link>
          ))}
          <Link
            href="/api-reference"
            className="block rounded-md px-2 py-1.5 text-sm text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
          >
            API reference
          </Link>
          <a
            href="/api/v1/openapi.json"
            className="block rounded-md px-2 py-1.5 text-sm text-[var(--accent)] hover:underline"
          >
            OpenAPI JSON
          </a>
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
