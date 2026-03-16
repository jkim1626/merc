import Link from "next/link";
import { getInsightDetail, getTopics } from "@/lib/api";
import {
  buildDashboardHref,
  readDashboardQuery,
  type DashboardSearchParams
} from "@/lib/window";
import { PageHeader } from "@/components/dashboard/page-header";
import { WindowControls } from "@/components/dashboard/window-controls";
import { TopicTrendCard } from "@/components/dashboard/topic-trend-card";
import { TopicTableCard } from "@/components/dashboard/topic-table-card";
import { EvidenceEmailCard } from "@/components/dashboard/evidence-email-card";
import { SectionHeader } from "@/components/dashboard/section-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TopicsPageProps {
  searchParams?: DashboardSearchParams;
}

export default async function TopicsPage({ searchParams }: TopicsPageProps) {
  const query = readDashboardQuery(searchParams);
  const topics = await getTopics(query);
  const activeQuery = { window: topics.meta.window, asOf: topics.meta.asOf };

  const evidenceInsights = await Promise.all(
    Array.from(
      new Set(topics.topThemes.slice(0, 2).map((topic) => topic.insightId))
    ).map((insightId) => getInsightDetail(insightId, activeQuery))
  );

  const evidenceEmails = evidenceInsights
    .flatMap((detail) => detail?.insight.supportingEmails.slice(0, 1) ?? [])
    .slice(0, 2);

  const leadTheme = topics.topThemes[0];
  const risingTheme = topics.risingThemes[0];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Topics and trends"
        title="See what the company is actually talking about, not just how much it is talking."
        subtitle="This surface ranks the themes driving company attention, highlights what is rising unusually fast, and connects each topic to the people and evidence behind it."
        actions={
          <WindowControls
            windowValue={topics.meta.window}
            asOf={topics.meta.asOf}
          />
        }
      />

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Link
          href={buildDashboardHref(`/insights/${leadTheme.insightId}`, activeQuery)}
          className="block"
        >
          <Card className="h-full transition-transform duration-200 hover:-translate-y-1">
          <CardHeader className="space-y-3">
            <div className="flex items-center justify-between gap-4">
              <Badge variant="outline" className="bg-white/80">
                Dominant theme
              </Badge>
              <p className="text-sm font-semibold text-accent">{leadTheme.delta}</p>
            </div>
            <CardTitle className="text-3xl">{leadTheme.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-7 text-muted-foreground">
              {leadTheme.summary}
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  Volume
                </p>
                <p className="mt-2 text-xl font-semibold text-slate-950">
                  {leadTheme.volume} emails
                </p>
              </div>
              <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  People
                </p>
                <p className="mt-2 text-sm leading-6 text-foreground">
                  {leadTheme.people.join(", ")}
                </p>
              </div>
              <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  Groups
                </p>
                <p className="mt-2 text-sm leading-6 text-foreground">
                  {leadTheme.groups.join(", ")}
                </p>
              </div>
            </div>
          </CardContent>
          </Card>
        </Link>

        <Link
          href={buildDashboardHref(`/insights/${risingTheme.insightId}`, activeQuery)}
          className="block"
        >
          <Card className="h-full overflow-hidden bg-primary text-primary-foreground transition-transform duration-200 hover:-translate-y-1">
          <CardHeader className="space-y-3">
            <Badge
              variant="outline"
              className="w-fit border-white/30 bg-white/10 text-white"
            >
              Fastest riser
            </Badge>
            <CardTitle className="text-3xl text-white">{risingTheme.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-7 text-primary-foreground/80">
            <p>{risingTheme.summary}</p>
            <div className="rounded-[1.35rem] border border-white/15 bg-white/10 p-4">
              <p className="text-xs uppercase tracking-[0.18em] text-primary-foreground/70">
                Why it matters
              </p>
              <p className="mt-3">
                Rising themes are the best proxy for where tomorrow’s executive
                attention will be pulled if current discussion patterns continue.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.35rem] border border-white/15 bg-white/10 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-primary-foreground/70">
                  Growth
                </p>
                <p className="mt-3 text-2xl text-white">{risingTheme.delta}</p>
              </div>
              <div className="rounded-[1.35rem] border border-white/15 bg-white/10 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-primary-foreground/70">
                  Evidence links
                </p>
                <p className="mt-3 text-2xl text-white">
                  {risingTheme.evidenceEmailIds.length}
                </p>
              </div>
            </div>
          </CardContent>
          </Card>
        </Link>
      </section>

      <TopicTrendCard
        title="Topic momentum"
        description="The chart tracks how the most visible themes are evolving across the current window, making it easier to separate sustained focus from one-off spikes."
        series={topics.trendSeries}
      />

      <section className="space-y-6">
        <SectionHeader
          title="Ranked themes"
          description="Top themes show what dominates attention right now. Rising themes show what is climbing fastest and likely to demand more executive focus next."
        />
        <div className="grid gap-6 xl:grid-cols-2">
          <TopicTableCard
            title="Top themes"
            description="Ranked by current communication share and executive relevance."
            topics={topics.topThemes}
            query={activeQuery}
          />
          <TopicTableCard
            title="Rising themes"
            description="Ranked by acceleration relative to the prior operating window."
            topics={topics.risingThemes}
            query={activeQuery}
          />
        </div>
      </section>

      <section className="space-y-6">
        <SectionHeader
          title="Representative evidence"
          description="Each topic claim should be easy to validate. These example emails show the kind of traffic driving the highest-signal themes."
        />
        <div className="grid gap-6 xl:grid-cols-2">
          {evidenceEmails.map((email) => (
            <EvidenceEmailCard key={email.id} email={email} />
          ))}
        </div>
      </section>
    </div>
  );
}
