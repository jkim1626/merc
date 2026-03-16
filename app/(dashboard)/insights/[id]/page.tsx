import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getInsightDetail } from "@/lib/api";
import {
  buildDashboardHref,
  readDashboardQuery,
  type DashboardSearchParams
} from "@/lib/window";
import { PageHeader } from "@/components/dashboard/page-header";
import { EvidenceEmailCard } from "@/components/dashboard/evidence-email-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface InsightPageProps {
  params: {
    id: string;
  };
  searchParams?: DashboardSearchParams;
}

export default async function InsightDetailPage({
  params,
  searchParams
}: InsightPageProps) {
  const query = readDashboardQuery(searchParams);
  const response = await getInsightDetail(params.id, query);

  if (!response) {
    notFound();
  }

  const { insight } = response;
  const activeQuery = { window: response.meta.window, asOf: response.meta.asOf };

  return (
    <div className="space-y-8">
      <div>
        <Link
          href={buildDashboardHref("/", activeQuery)}
          className="mb-4 inline-flex items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to overview
        </Link>
        <PageHeader
          eyebrow="Explainable evidence"
          title={insight.title}
          subtitle={insight.summary}
          actions={
            <div className="space-y-3 rounded-[1.5rem] border border-white/80 bg-white/75 p-4">
              <Badge
                variant={
                  insight.severity === "critical"
                    ? "critical"
                    : insight.severity === "high"
                      ? "high"
                      : insight.severity === "medium"
                        ? "medium"
                        : "low"
                }
                className="w-fit"
              >
                {insight.severity} severity
              </Badge>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  Insight score
                </p>
                <p className="mt-2 font-display text-4xl text-slate-950">
                  {insight.score}
                </p>
              </div>
            </div>
          }
        />
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {insight.metrics.map((metric) => (
          <Card key={metric.label}>
            <CardContent className="space-y-3 p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {metric.label}
              </p>
              <p className="text-3xl font-display text-slate-950">{metric.value}</p>
              {metric.change ? (
                <p className="text-sm text-accent">{metric.change}</p>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader className="space-y-3">
            <CardTitle className="text-2xl">Why this was flagged</CardTitle>
            <p className="text-sm leading-6 text-muted-foreground">
              The dashboard only surfaces issues that are explainable. These are
              the specific signals behind this insight.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-3 text-sm leading-7 text-muted-foreground">
              {insight.whyFlagged.map((reason) => (
                <li key={reason} className="flex gap-3">
                  <span className="mt-2 h-1.5 w-1.5 rounded-full bg-accent" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
            <div className="rounded-[1.35rem] bg-secondary/60 p-4 text-sm leading-7 text-muted-foreground">
              <p className="font-semibold text-foreground">Involved people</p>
              <p className="mt-2">{insight.involvedPeople.join(", ")}</p>
              <p className="mt-4 font-semibold text-foreground">Involved groups</p>
              <p className="mt-2">{insight.involvedGroups.join(", ")}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-3">
            <CardTitle className="text-2xl">Timeline</CardTitle>
            <p className="text-sm leading-6 text-muted-foreground">
              The sequence below shows how the issue gathered momentum.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {insight.timeline.map((event) => (
              <div
                key={`${event.at}-${event.label}`}
                className="rounded-[1.35rem] border border-border/60 bg-white/70 p-4"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
                  {new Date(event.at).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit"
                  })}
                </p>
                <p className="mt-2 font-semibold text-slate-950">{event.label}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {event.detail}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl">Supporting emails</h2>
          <p className="text-sm leading-6 text-muted-foreground">
            Representative messages that explain why the system surfaced this insight.
          </p>
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          {insight.supportingEmails.map((email) => (
            <EvidenceEmailCard key={email.id} email={email} />
          ))}
        </div>
      </section>

      {insight.relatedInsights.length > 0 ? (
        <section className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl">Related insights</h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Nearby issues that help explain the broader operating picture.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {insight.relatedInsights.map((related) => (
              <Link
                key={related.id}
                href={buildDashboardHref(`/insights/${related.id}`, activeQuery)}
              >
                <Card className="h-full transition-transform duration-200 hover:-translate-y-1">
                  <CardContent className="space-y-3 p-6">
                    <Badge variant="outline" className="w-fit bg-white/80">
                      {related.type}
                    </Badge>
                    <h3 className="text-xl">{related.title}</h3>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {related.summary}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
