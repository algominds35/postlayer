import Link from "next/link";
import { ToolCta } from "@/components/tools/tool-cta";
import { ToolFaq, type FaqItem } from "@/components/tools/tool-faq";
import { freeTools } from "@/config/tools";

export function ToolShell({
  title,
  description,
  children,
  examples,
  faqs,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  examples?: React.ReactNode;
  faqs: FaqItem[];
}) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <p className="mb-3 text-sm">
        <Link
          href="/tools"
          className="text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
        >
          ← Free tools
        </Link>
      </p>
      <p className="mb-3 text-sm font-medium tracking-wide text-[var(--accent)]">
        Free tool
      </p>
      <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-4xl tracking-tight md:text-5xl">
        {title}
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-[var(--muted-foreground)]">
        {description}
      </p>
      <p className="mt-3 text-sm text-[var(--muted-foreground)]">
        Runs in your browser. No account required.
      </p>

      <div className="mt-10">{children}</div>

      {examples ? (
        <section className="mt-16">
          <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tight">
            Examples
          </h2>
          <div className="mt-6">{examples}</div>
        </section>
      ) : null}

      <ToolFaq items={faqs} />
      <ToolCta />

      <section className="mt-16 border-t border-[var(--border)] pt-10">
        <h2 className="text-sm font-medium text-[var(--foreground)]">
          More free tools
        </h2>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {freeTools.map((tool) => (
            <li key={tool.slug}>
              <Link
                href={tool.path}
                className="text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--accent)]"
              >
                {tool.shortTitle}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
