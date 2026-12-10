import { absoluteUrl } from "@/lib/utils";

export type SeoFaqItem = { question: string; answer: string };

export function SeoFaq({ items }: { items: SeoFaqItem[] }) {
  if (!items.length) return null;

  return (
    <section className="mt-16">
      <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tight">
        FAQ
      </h2>
      <dl className="mt-6 space-y-6">
        {items.map((item) => (
          <div key={item.question} className="border-t border-[var(--border)] pt-5">
            <dt className="font-medium text-[var(--foreground)]">
              {item.question}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
              {item.answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function FaqJsonLd({
  items,
  path,
}: {
  items: SeoFaqItem[];
  path: string;
}) {
  if (!items.length) return null;

  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: absoluteUrl(path),
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
