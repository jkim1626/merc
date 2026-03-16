import Link from "next/link";
import { getPeople } from "@/lib/api";
import {
  buildDashboardHref,
  readDashboardQuery,
  type DashboardSearchParams
} from "@/lib/window";
import type { PersonRankingEntry } from "@/lib/types";
import { PageHeader } from "@/components/dashboard/page-header";
import { WindowControls } from "@/components/dashboard/window-controls";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PeoplePageProps {
  searchParams?: DashboardSearchParams;
}

interface WatchItem {
  label: string;
  entry?: PersonRankingEntry;
  metricLabel: string;
  metricValue?: string;
}

interface ResolvedWatchItem {
  label: string;
  entry: PersonRankingEntry;
  metricLabel: string;
  metricValue: string;
}

export default async function PeoplePage({ searchParams }: PeoplePageProps) {
  const query = readDashboardQuery(searchParams);
  const people = await getPeople(query);
  const activeQuery = { window: people.meta.window, asOf: people.meta.asOf };

  const watchCandidates: WatchItem[] = [
    {
      label: "Most central",
      entry: people.mostCentral[0],
      metricLabel: "Centrality",
      metricValue: people.mostCentral[0]?.centralityScore.toFixed(1)
    },
    {
      label: "Strongest bridge",
      entry: people.bridgePeople[0],
      metricLabel: "Bridge score",
      metricValue: people.bridgePeople[0]?.bridgeScore.toFixed(1)
    },
    {
      label: "Highest overload risk",
      entry: people.overloadedPeople[0],
      metricLabel: "Overload score",
      metricValue: people.overloadedPeople[0]?.overloadScore.toFixed(1)
    }
  ];

  const peopleToWatch = watchCandidates.filter(
    (item): item is ResolvedWatchItem => Boolean(item.entry && item.metricValue)
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Power centers"
        title="The few people worth watching most closely this window."
        subtitle="A compact view of who is driving communication flow, bridging silos, or becoming a coordination risk."
        actions={
          <WindowControls
            windowValue={people.meta.window}
            asOf={people.meta.asOf}
          />
        }
      />

      {peopleToWatch.length > 0 ? (
        <Card>
          <CardHeader className="space-y-3">
            <CardTitle className="text-2xl">People to Watch</CardTitle>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              The three highest-signal roles in the current window: the person at
              the center, the strongest bridge, and the biggest overload risk.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {peopleToWatch.map(({ label, entry, metricLabel, metricValue }) => (
              <Link
                key={label}
                href={buildDashboardHref(`/insights/${entry.insightId}`, activeQuery)}
                className="block rounded-[1.35rem] border border-border/60 bg-white/70 p-5 transition-colors hover:bg-white"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className="bg-white/80">
                        {label}
                      </Badge>
                      <h2 className="text-xl leading-tight">{entry.name}</h2>
                    </div>
                    <p className="text-sm font-medium text-foreground/80">
                      {entry.title} · {entry.group}
                    </p>
                    <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
                      {entry.rationale}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3 lg:min-w-[11rem]">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      {metricLabel}
                    </p>
                    <p className="mt-2 text-2xl font-semibold text-slate-950">
                      {metricValue}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      ) : (
        <EmptyState
          title="No people signals available"
          description="This page will populate once the people route returns centrality, bridge, or overload signals for the selected window."
        />
      )}

      {people.topPairs.length > 0 ? (
        <Card className="bg-white/65">
          <CardHeader className="space-y-2">
            <CardTitle className="text-xl">Secondary concentration pairs</CardTitle>
            <p className="text-sm leading-6 text-muted-foreground">
              Additional context below the main people-to-watch surface.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            {people.topPairs.map((pair) => (
              <Link
                key={pair.id}
                href={buildDashboardHref(`/insights/${pair.insightId}`, activeQuery)}
                className="flex flex-col gap-3 rounded-[1.15rem] border border-border/60 bg-white/70 p-4 transition-colors hover:bg-white sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-950">
                    {pair.people[0]} + {pair.people[1]}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {pair.summary}
                  </p>
                </div>
                <div className="text-sm font-medium text-accent">
                  {pair.concentration}% concentration
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
