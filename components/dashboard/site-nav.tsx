"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { BarChart3, FileText, Flame, Network, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Brief", icon: FileText },
  { href: "/people", label: "People", icon: Users },
  { href: "/topics", label: "Topics", icon: Network },
  { href: "/bottlenecks", label: "Bottlenecks", icon: Flame }
];

export function SiteNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const preservedQuery = searchParams.toString();

  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={preservedQuery ? `/?${preservedQuery}` : "/"}
            className="flex min-w-0 items-center gap-3"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <BarChart3 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold uppercase tracking-[0.32em] text-accent">
                Enron Pulse
              </p>
              <p className="truncate font-display text-lg text-foreground">
                Executive operating dashboard
              </p>
            </div>
          </Link>
          <div className="hidden rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground sm:block">
            CEO morning brief
          </div>
        </div>
        <nav className="flex flex-wrap gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={preservedQuery ? `${item.href}?${preservedQuery}` : item.href}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-white/70 bg-white/70 text-muted-foreground hover:bg-white hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
