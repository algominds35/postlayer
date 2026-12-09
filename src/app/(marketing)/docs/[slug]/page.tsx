import Link from "next/link";
import { notFound } from "next/navigation";
import { DocMarkdown } from "@/components/docs/doc-markdown";
import { docSections, getDocSection } from "@/lib/docs/content";
import { createMetadata } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return docSections.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Params) {
  const { slug } = await params;
  const section = getDocSection(slug);
  if (!section) return {};
  return createMetadata({
    title: section.title,
    description: section.summary,
    path: `/docs/${section.slug}`,
  });
}

export default async function DocSectionPage({ params }: Params) {
  const { slug } = await params;
  const section = getDocSection(slug);
  if (!section) notFound();

  return (
    <article>
      <p className="text-sm font-medium tracking-wide text-[var(--accent)]">
        <Link href="/docs" className="hover:underline">
          Docs
        </Link>
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl tracking-tight">
        {section.title}
      </h1>
      <p className="mt-3 text-[var(--muted-foreground)]">{section.summary}</p>
      <div className="mt-10">
        <DocMarkdown source={section.body} />
      </div>
    </article>
  );
}
