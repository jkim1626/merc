import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MetricPills } from "@/components/dashboard/metric-pills";
import type { BottleneckItem } from "@/lib/types";
import type { DashboardQuery } from "@/lib/window";
import { buildDashboardHref } from "@/lib/window";

const severityVariant = {
  critical: "critical",
  high: "high",
  medium: "medium",
  low: "low"
} as const;

const typeLabels = {
  slow_chain: "Slow chain",
  escalation: "Escalation",
  exec_involvement: "Executive involvement",
  legal_finance: "Legal / Finance",
  overload: "Overload"
} as const;

export function BottleneckListCard({
  items,
  query
}: {
  items: BottleneckItem[];
  query: DashboardQuery;
}) {
  return (
    <Card>
      <CardHeader className="space-y-3">
        <CardTitle className="text-2xl">Ranked bottlenecks</CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">
          These are the coordination breakdowns most likely to slow decisions or
          concentrate risk if they continue.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item, index) => (
          <Link
            key={item.id}
            href={buildDashboardHref(`/insights/${item.insightId}`, query)}
            className="block rounded-[1.35rem] border border-border/60 bg-white/70 p-5 transition-colors hover:bg-white"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/8 text-sm font-semibold text-primary">
                {index + 1}
              </div>
              <div className="min-w-0 flex-1 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl leading-tight">{item.title}</h3>
                      <Badge variant={severityVariant[item.severity]}>
                        {item.severity}
                      </Badge>
                      <Badge variant="outline" className="bg-white/80">
                        {typeLabels[item.type]}
                      </Badge>
                    </div>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {item.summary}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-secondary/60 px-4 py-3 text-right">
                      <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                        Score
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-slate-950">
                        {item.score}
                      </p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </div>
                </div>
                <MetricPills metrics={item.metrics} />
                <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
                  {item.whyFlagged.map((reason) => (
                    <li key={reason} className="flex gap-3">
                      <span className="mt-2 h-1.5 w-1.5 rounded-full bg-accent" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      Involved people
                    </p>
                    <p className="mt-2 text-sm leading-6 text-foreground">
                      {item.involvedPeople.join(", ")}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      Affected groups
                    </p>
                    <p className="mt-2 text-sm leading-6 text-foreground">
                      {item.involvedGroups.join(", ")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
