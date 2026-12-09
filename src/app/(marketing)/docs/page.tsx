import { DocsSearch } from "@/components/docs/docs-search";
import { docSections } from "@/lib/docs/content";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Developer documentation",
  description:
    "Quickstart, authentication, errors, webhooks, platform limits, scheduling, and API examples for PostLayer /v1.",
  path: "/docs",
});

export default function DocsIndexPage() {
  return (
    <div>
      <p className="text-sm font-medium tracking-wide text-[var(--accent)]">
        Docs
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl tracking-tight md:text-5xl">
        Developer documentation
      </h1>
      <p className="mt-4 max-w-2xl text-[var(--muted-foreground)]">
        Searchable guides for the versioned REST API. Live OpenAPI at{" "}
        <a className="text-[var(--accent)] hover:underline" href="/api/v1/openapi.json">
          /api/v1/openapi.json
        </a>
        .
      </p>
      <div className="mt-10">
        <DocsSearch sections={docSections} />
      </div>
    </div>
  );
}
