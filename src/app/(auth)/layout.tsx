import Link from "next/link";
import { siteConfig } from "@/config/site";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-16 items-center justify-between border-b border-[var(--border)] px-6">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-lg tracking-tight"
        >
          {siteConfig.name}
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex flex-1 items-center px-6 py-16">{children}</main>
    </div>
  );
}
