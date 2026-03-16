import { Suspense } from "react";
import { SiteNav } from "@/components/dashboard/site-nav";

function SiteNavFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold uppercase tracking-[0.32em] text-accent">
                Enron Pulse
              </p>
              <p className="truncate font-display text-lg text-foreground">
                Executive operating dashboard
              </p>
            </div>
          </div>
          <div className="hidden rounded-full border border-white/80 bg-white/70 px-3 py-1.5 text-xs uppercase tracking-[0.18em] text-muted-foreground sm:block">
            CEO morning brief
          </div>
        </div>
        <nav className="flex flex-wrap gap-2">
          {["Brief", "People", "Topics", "Bottlenecks"].map((label) => (
            <div
              key={label}
              className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-4 py-2 text-sm font-medium text-muted-foreground"
            >
              {label}
            </div>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[32rem] bg-gradient-to-b from-sky-100/50 via-transparent to-transparent" />
      <Suspense fallback={<SiteNavFallback />}>
        <SiteNav />
      </Suspense>
      <main className="relative mx-auto flex max-w-[1440px] flex-col px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
