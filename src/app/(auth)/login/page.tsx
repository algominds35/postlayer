import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Log in",
  description: "Sign in to your PostLayer workspace.",
  path: "/login",
  noIndex: true,
});

export default function LoginPage() {
  return (
    <div className="w-full">
      <div className="mx-auto mb-10 max-w-md text-center">
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Log in
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Access your workspace dashboard and API keys.
        </p>
      </div>
      <Suspense fallback={<div className="mx-auto h-64 max-w-md animate-pulse rounded-lg bg-[var(--muted)]" />}>
        <AuthForm mode="login" />
      </Suspense>
    </div>
  );
}
