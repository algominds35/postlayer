import { cn } from "@/lib/utils";
import type { SeoLanding } from "@/config/seo-landings";

const tones: Record<
  SeoLanding["status"],
  { label: string; className: string }
> = {
  live: {
    label: "Live",
    className:
      "border-[color-mix(in_oklab,var(--success)_35%,var(--border))] bg-[color-mix(in_oklab,var(--success)_10%,transparent)] text-[var(--success)]",
  },
  coming_soon: {
    label: "Coming soon",
    className:
      "border-[var(--border)] bg-[var(--muted)] text-[var(--muted-foreground)]",
  },
  roadmap: {
    label: "Roadmap",
    className:
      "border-[color-mix(in_oklab,var(--accent)_35%,var(--border))] bg-[var(--accent-soft)] text-[var(--accent)]",
  },
  beta: {
    label: "Beta / waitlist",
    className:
      "border-[color-mix(in_oklab,var(--accent)_35%,var(--border))] bg-[var(--accent-soft)] text-[var(--accent)]",
  },
};

export function AvailabilityBadge({
  status,
  className,
}: {
  status: SeoLanding["status"];
  className?: string;
}) {
  const tone = tones[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium tracking-wide",
        tone.className,
        className,
      )}
    >
      {tone.label}
    </span>
  );
}
