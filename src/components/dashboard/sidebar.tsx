"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Calendar,
  Clock,
  CreditCard,
  History,
  Image,
  KeyRound,
  LayoutDashboard,
  Link2,
  PenSquare,
  ScrollText,
  Settings,
  Terminal,
  Users,
  Webhook,
} from "lucide-react";
import { dashboardNav } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const icons = {
  LayoutDashboard,
  Link2,
  PenSquare,
  Calendar,
  Clock,
  History,
  Image,
  KeyRound,
  Terminal,
  ScrollText,
  Webhook,
  BarChart3,
  CreditCard,
  Users,
  Settings,
} as const;

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)]">
      <div className="flex h-14 items-center border-b border-[var(--border)] px-4">
        <Link
          href="/dashboard"
          className="font-[family-name:var(--font-display)] text-base tracking-tight"
        >
          {siteConfig.name}
        </Link>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {dashboardNav.map((item) => {
          const Icon = icons[item.icon];
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-md px-2.5 py-2 text-sm transition-colors",
                active
                  ? "bg-[var(--accent-soft)] text-[var(--foreground)]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-[var(--border)] p-3">
        <Link
          href="/"
          className="block rounded-md px-2.5 py-2 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        >
          ← Marketing site
        </Link>
      </div>
    </aside>
  );
}
