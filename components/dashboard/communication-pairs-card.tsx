import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { CommunicationPair } from "@/lib/types";
import type { DashboardQuery } from "@/lib/window";
import { buildDashboardHref } from "@/lib/window";

export function CommunicationPairsCard({
  pairs,
  query
}: {
  pairs: CommunicationPair[];
  query: DashboardQuery;
}) {
  return (
    <Card>
      <CardHeader className="space-y-3">
        <CardTitle className="text-2xl">Concentration pairs</CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">
          The pairs below carry an outsized share of cross-functional coordination,
          which can accelerate decisions or create dependency risk.
        </p>
      </CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-2">
        {pairs.map((pair) => (
          <Link
            key={pair.id}
            href={buildDashboardHref(`/insights/${pair.insightId}`, query)}
            className="rounded-[1.35rem] border border-border/60 bg-white/70 p-5 transition-colors hover:bg-white"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Communication pair
                </p>
                <h3 className="mt-2 text-xl leading-tight">
                  {pair.people[0]} + {pair.people[1]}
                </h3>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  Volume
                </p>
                <p className="mt-2 text-xl font-semibold text-slate-950">
                  {pair.volume} emails
                </p>
              </div>
              <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  Concentration
                </p>
                <p className="mt-2 text-xl font-semibold text-slate-950">
                  {pair.concentration}%
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{pair.summary}</p>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
