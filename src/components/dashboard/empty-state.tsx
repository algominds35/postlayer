import { Badge } from "@/components/ui/badge";

export function EmptyState({
  title,
  description,
  phaseNote = "Available in a later phase — no simulated data.",
}: {
  title: string;
  description: string;
  phaseNote?: string;
}) {
  return (
    <div className="flex min-h-[320px] flex-col items-start justify-center rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] px-8 py-12">
      <Badge>Not live yet</Badge>
      <h2 className="mt-4 font-[family-name:var(--font-display)] text-2xl tracking-tight">
        {title}
      </h2>
      <p className="mt-2 max-w-xl text-sm text-[var(--muted-foreground)]">
        {description}
      </p>
      <p className="mt-6 text-xs text-[var(--muted-foreground)]">{phaseNote}</p>
    </div>
  );
}
