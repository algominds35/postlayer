import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { createMetadata } from "@/lib/seo";

export const metadata = createMetadata({
  title: "Create account",
  description: "Register for PostLayer and get your API key.",
  path: "/register",
  noIndex: true,
});

export default function RegisterPage() {
  return (
    <div className="w-full">
      <div className="mx-auto mb-10 max-w-md text-center">
        <h1 className="font-[family-name:var(--font-display)] text-3xl tracking-tight">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Email and password auth via Supabase. A workspace is created on signup.
        </p>
      </div>
      <Suspense fallback={<div className="mx-auto h-64 max-w-md animate-pulse rounded-lg bg-[var(--muted)]" />}>
        <AuthForm mode="register" />
      </Suspense>
    </div>
  );
}
