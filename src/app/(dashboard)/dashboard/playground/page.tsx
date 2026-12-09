import { PlaygroundPanel } from "@/components/dashboard/playground-panel";

export default function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          API Playground
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Authenticated requests against the versioned REST API.
        </p>
      </div>
      <PlaygroundPanel />
    </div>
  );
}
