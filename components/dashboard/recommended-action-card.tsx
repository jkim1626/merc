import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { RecommendedAction } from "@/lib/types";
import type { DashboardQuery } from "@/lib/window";
import { buildDashboardHref } from "@/lib/window";
import { cn } from "@/lib/utils";

const severityVariant = {
  critical: "critical",
  high: "high",
  medium: "medium",
  low: "low"
} as const;

export function RecommendedActionCard({
  action,
  query,
  featured = false
}: {
  action: RecommendedAction;
  query: DashboardQuery;
  featured?: boolean;
}) {
  const primaryInsightId = action.linkedInsightIds[0];

  return (
    <Link
      href={buildDashboardHref(`/insights/${primaryInsightId}`, query)}
      className={cn(
        "block rounded-[1.35rem] border p-5 transition-transform duration-200 hover:-translate-y-1",
        featured
          ? "border-white/15 bg-white/10 hover:bg-white/15"
          : "border-border/60 bg-white/70 hover:bg-white"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={featured ? "outline" : severityVariant[action.severity]}
              className={featured ? "border-white/30 bg-white/10 text-white" : ""}
            >
              {action.severity}
            </Badge>
            {action.timeHorizon ? (
              <Badge
                variant="outline"
                className={featured ? "border-white/30 bg-white/10 text-white" : "bg-white/80"}
              >
                {action.timeHorizon}
              </Badge>
            ) : null}
          </div>
          <h3 className={cn("text-xl leading-tight", featured ? "text-white" : "")}>
            {action.title}
          </h3>
          <p
            className={cn(
              "max-w-3xl text-sm leading-6",
              featured ? "text-primary-foreground/80" : "text-muted-foreground"
            )}
          >
            {action.summary}
          </p>
        </div>
        <ArrowUpRight
          className={cn(
            "mt-1 h-4 w-4 shrink-0",
            featured ? "text-primary-foreground/70" : "text-muted-foreground"
          )}
        />
      </div>

      <ul
        className={cn(
          "mt-4 space-y-2 text-sm leading-6",
          featured ? "text-primary-foreground/80" : "text-muted-foreground"
        )}
      >
        {action.whyNow.slice(0, 2).map((reason) => (
          <li key={reason} className="flex gap-3">
            <span
              className={cn(
                "mt-2 h-1.5 w-1.5 rounded-full",
                featured ? "bg-white/70" : "bg-accent"
              )}
            />
            <span>{reason}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div
          className={cn(
            "rounded-2xl px-4 py-3",
            featured ? "bg-white/10" : "bg-secondary/60"
          )}
        >
          <p
            className={cn(
              "text-xs uppercase tracking-[0.16em]",
              featured ? "text-primary-foreground/70" : "text-muted-foreground"
            )}
          >
            Owners
          </p>
          <p className={cn("mt-2 text-sm leading-6", featured ? "text-white" : "text-foreground")}>
            {action.owners.join(", ")}
          </p>
        </div>
        {action.projectedLatency ? (
          <div
            className={cn(
              "rounded-2xl px-4 py-3",
              featured ? "bg-white/10" : "bg-secondary/60"
            )}
          >
            <p
              className={cn(
                "text-xs uppercase tracking-[0.16em]",
                featured ? "text-primary-foreground/70" : "text-muted-foreground"
              )}
            >
              Projected latency
            </p>
            <p className={cn("mt-2 text-sm leading-6", featured ? "text-white" : "text-foreground")}>
              {action.projectedLatency}
            </p>
          </div>
        ) : null}
        {action.escalationPath ? (
          <div
            className={cn(
              "rounded-2xl px-4 py-3",
              featured ? "bg-white/10" : "bg-secondary/60"
            )}
          >
            <p
              className={cn(
                "text-xs uppercase tracking-[0.16em]",
                featured ? "text-primary-foreground/70" : "text-muted-foreground"
              )}
            >
              Escalation path
            </p>
            <p className={cn("mt-2 text-sm leading-6", featured ? "text-white" : "text-foreground")}>
              {action.escalationPath.join(" -> ")}
            </p>
          </div>
        ) : null}
      </div>
    </Link>
  );
}
