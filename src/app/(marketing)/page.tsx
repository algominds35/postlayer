import Link from "next/link";
import { createMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { buttonVariants } from "@/components/ui/button";
import { WaitlistForm } from "@/components/seo/waitlist-form";
import { cn } from "@/lib/utils";

export const metadata = createMetadata({
  path: "/",
  description: siteConfig.description,
});

export default function HomePage() {
  return (
    <section className="hero-atmosphere relative overflow-hidden">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col justify-center px-6 py-24">
        <p className="animate-fade-up font-[family-name:var(--font-display)] text-5xl tracking-tight text-[var(--foreground)] md:text-7xl">
          {siteConfig.name}
        </p>
        <h1 className="animate-fade-up-delay mt-6 max-w-3xl font-[family-name:var(--font-display)] text-3xl tracking-tight text-[var(--foreground)] md:text-5xl">
          {siteConfig.tagline}
        </h1>
        <p className="animate-fade-up-delay-2 mt-6 max-w-2xl text-lg text-[var(--muted-foreground)] md:text-xl">
          {siteConfig.description}
        </p>
        <div className="animate-fade-up-delay-2 mt-10 space-y-4">
          <p className="text-sm font-medium tracking-wide text-[var(--foreground)]">
            Early access beta — join the waitlist
          </p>
          <WaitlistForm
            source="home"
            variant="compact"
            idPrefix="home-waitlist"
          />
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/docs"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
            >
              Read the Docs
            </Link>
            <Link
              href="/register"
              className={cn(
                buttonVariants({ variant: "ghost", size: "lg" }),
                "text-[var(--muted-foreground)]",
              )}
            >
              Create account
            </Link>
          </div>
        </div>
        <div className="animate-fade-up-delay-2 mt-16 max-w-3xl rounded-lg border border-[var(--border)] bg-[color-mix(in_oklab,var(--surface)_80%,transparent)] p-5 font-[family-name:var(--font-mono)] text-sm text-[var(--muted-foreground)] shadow-[0_0_0_1px_var(--border)]">
          <div className="mb-3 flex items-center gap-2">
            <span className="glow-dot h-2 w-2 rounded-full bg-[var(--accent)]" />
            <span>POST /v1/posts</span>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap text-[var(--foreground)]">
{`{
  "accounts": ["ig_business_…"],
  "text": "Ship once. Publish everywhere.",
  "media": ["https://cdn.example/image.jpg"]
}`}
          </pre>
        </div>
      </div>
    </section>
  );
}
