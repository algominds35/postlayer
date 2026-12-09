import { PageShell } from "@/components/marketing/page-shell";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Blog",
  description: "Product updates, API design notes, and Meta App Review lessons — empty until we publish real posts.",
  path: "/blog",
});

export default function Page() {
  return (
    <PageShell
      eyebrow="Writing"
      title="Blog"
      description="Product updates, API design notes, and Meta App Review lessons — empty until we publish real posts."
    >
      <div className="rounded-lg border border-dashed border-[var(--border)] p-8 text-sm text-[var(--muted-foreground)]">
        No posts yet.
      </div>
    </PageShell>
  );
}
