export function PageShell({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20">
      {eyebrow ? (
        <p className="mb-3 text-sm font-medium tracking-wide text-[var(--accent)]">
          {eyebrow}
        </p>
      ) : null}
      <h1 className="max-w-3xl font-[family-name:var(--font-display)] text-4xl tracking-tight text-[var(--foreground)] md:text-5xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-5 max-w-2xl text-lg text-[var(--muted-foreground)]">
          {description}
        </p>
      ) : null}
      {children ? <div className="mt-12">{children}</div> : null}
    </div>
  );
}
