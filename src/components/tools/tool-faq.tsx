export type FaqItem = { question: string; answer: string };

export function ToolFaq({ items }: { items: FaqItem[] }) {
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
            <dd className="mt-2 text-sm text-[var(--muted-foreground)]">
              {item.answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
