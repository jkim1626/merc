import { getBottlenecks } from "@/lib/api";
import {
  readDashboardQuery,
  type DashboardSearchParams
} from "@/lib/window";
import { PageHeader } from "@/components/dashboard/page-header";
import { WindowControls } from "@/components/dashboard/window-controls";
import { BottleneckListCard } from "@/components/dashboard/bottleneck-list-card";
import { EmptyState } from "@/components/shared/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface BottlenecksPageProps {
  searchParams?: DashboardSearchParams;
}

export default async function BottlenecksPage({
  searchParams
}: BottlenecksPageProps) {
  const query = readDashboardQuery(searchParams);
  const response = await getBottlenecks(query);
  const activeQuery = { window: response.meta.window, asOf: response.meta.asOf };
  const hasBottlenecks = response.bottlenecks.length > 0;

  const highSeverityCount = response.bottlenecks.filter((item) =>
    ["high", "critical"].includes(item.severity)
  ).length;
  const highestScore = hasBottlenecks
    ? Math.max(...response.bottlenecks.map((item) => item.score))
    : 0;
  const affectedGroups = new Set(
    response.bottlenecks.flatMap((item) => item.involvedGroups)
  ).size;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Friction"
        title="See where coordination is starting to drag before it becomes visible in outcomes."
        subtitle="Bottlenecks turn communication patterns into operating risk: slow chains, overloaded nodes, repeated escalations, and approval paths that are getting too long."
        actions={
          <WindowControls
            windowValue={response.meta.window}
            asOf={response.meta.asOf}
          />
        }
      />

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="space-y-3 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Highest score
            </p>
            <p className="text-4xl font-display text-slate-950">{highestScore}</p>
            <p className="text-sm leading-6 text-muted-foreground">
              The most acute friction signal in the current operating window.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              High severity items
            </p>
            <p className="text-4xl font-display text-slate-950">
              {highSeverityCount}
            </p>
            <p className="text-sm leading-6 text-muted-foreground">
              Bottlenecks severe enough to deserve executive awareness now.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Affected groups
            </p>
            <p className="text-4xl font-display text-slate-950">{affectedGroups}</p>
            <p className="text-sm leading-6 text-muted-foreground">
              The number of functions already touched by the current friction set.
            </p>
          </CardContent>
        </Card>
      </section>

      {hasBottlenecks ? (
        <BottleneckListCard items={response.bottlenecks} query={activeQuery} />
      ) : (
        <EmptyState
          title="No bottlenecks flagged"
          description="The selected window does not currently contain any bottlenecks that meet the ranking threshold."
        />
      )}
    </div>
  );
}
