import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MetricPills } from "@/components/dashboard/metric-pills";
import type { PersonRankingEntry } from "@/lib/types";
import type { DashboardQuery } from "@/lib/window";
import { buildDashboardHref } from "@/lib/window";

export function PeopleRankingCard({
  title,
  description,
  entries,
  query
}: {
  title: string;
  description: string;
  entries: PersonRankingEntry[];
  query: DashboardQuery;
}) {
  return (
    <Card className="h-full">
      <CardHeader className="space-y-3">
        <CardTitle className="text-2xl">{title}</CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {entries.map((entry, index) => (
          <Link
            key={entry.id}
            href={buildDashboardHref(`/insights/${entry.insightId}`, query)}
            className="block rounded-[1.35rem] border border-border/60 bg-white/70 p-5 transition-colors hover:bg-white"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/8 text-sm font-semibold text-primary">
                {index + 1}
              </div>
              <div className="min-w-0 flex-1 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl leading-tight">{entry.name}</h3>
                      <Badge variant="outline" className="bg-white/80">
                        {entry.group}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium text-foreground/80">
                      {entry.title}
                    </p>
                    <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                      {entry.rationale}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>

                <div className="grid gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      Centrality
                    </p>
                    <p className="mt-2 text-xl font-semibold text-slate-950">
                      {entry.centralityScore.toFixed(1)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      Bridge
                    </p>
                    <p className="mt-2 text-xl font-semibold text-slate-950">
                      {entry.bridgeScore.toFixed(1)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      Overload
                    </p>
                    <p className="mt-2 text-xl font-semibold text-slate-950">
                      {entry.overloadScore.toFixed(1)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      Traffic share
                    </p>
                    <p className="mt-2 text-xl font-semibold text-slate-950">
                      {entry.communicationShare}%
                    </p>
                  </div>
                </div>

                <MetricPills metrics={entry.metrics} />
              </div>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
