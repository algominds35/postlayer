import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ToolCta({
  title = "Ready to publish for real?",
  description = "Get an API key and publish to Instagram or Facebook through PostLayer’s versioned REST API.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <aside className="mt-16 rounded-lg border border-[var(--border)] bg-[color-mix(in_oklab,var(--accent)_6%,var(--surface))] p-6">
      <h2 className="font-[family-name:var(--font-display)] text-xl tracking-tight">
        {title}
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-[var(--muted-foreground)]">
        {description}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href="/register"
          className={cn(buttonVariants({ variant: "accent" }))}
        >
          Get API Key
        </Link>
        <Link
          href="/docs"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          Read the Docs
        </Link>
      </div>
    </aside>
  );
}
