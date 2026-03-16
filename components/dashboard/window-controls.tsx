"use client";

import { useMemo, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, formatAsOfDate } from "@/lib/utils";
import { WINDOW_OPTIONS, type WindowOption } from "@/lib/window";

export function WindowControls({
  windowValue,
  asOf
}: {
  windowValue: WindowOption;
  asOf: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const resolvedAsOf = useMemo(() => asOf.slice(0, 10), [asOf]);

  function updateQuery(nextWindow: WindowOption, nextAsOf: string) {
    const params = new URLSearchParams();
    params.set("window", nextWindow);
    params.set("asOf", nextAsOf);

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  }

  return (
    <div className="space-y-3 rounded-[1.5rem] border border-white/80 bg-background/85 p-4 shadow-inset">
      <div className="flex flex-wrap gap-2">
        {WINDOW_OPTIONS.map((option) => {
          const active = option === windowValue;
          return (
            <Button
              key={option}
              variant={active ? "default" : "outline"}
              size="sm"
              disabled={isPending}
              onClick={() => updateQuery(option, resolvedAsOf)}
              className={cn(active ? "shadow-sm" : "bg-white/75")}
            >
              {option}
            </Button>
          );
        })}
      </div>
      <label className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/75 px-3 py-2 text-sm text-muted-foreground">
        <CalendarDays className="h-4 w-4 text-accent" />
        <span className="min-w-0 flex-1">
          As of <span className="font-medium text-foreground">{formatAsOfDate(resolvedAsOf)}</span>
        </span>
        <input
          type="date"
          value={resolvedAsOf}
          disabled={isPending}
          onChange={(event) => updateQuery(windowValue, event.target.value)}
          className="rounded-lg border border-border bg-background px-2 py-1 text-foreground outline-none"
        />
      </label>
    </div>
  );
}
