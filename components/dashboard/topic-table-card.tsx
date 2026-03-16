import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { TopicEntry } from "@/lib/types";
import type { DashboardQuery } from "@/lib/window";
import { buildDashboardHref } from "@/lib/window";

export function TopicTableCard({
  title,
  description,
  topics,
  query
}: {
  title: string;
  description: string;
  topics: TopicEntry[];
  query: DashboardQuery;
}) {
  return (
    <Card className="h-full">
      <CardHeader className="space-y-3">
        <CardTitle className="text-2xl">{title}</CardTitle>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {topics.map((topic, index) => (
          <Link
            key={topic.id}
            href={buildDashboardHref(`/insights/${topic.insightId}`, query)}
            className="block rounded-[1.35rem] border border-border/60 bg-white/70 p-5 transition-colors hover:bg-white"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/8 text-sm font-semibold text-primary">
                {index + 1}
              </div>
              <div className="min-w-0 flex-1 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-xl leading-tight">{topic.name}</h3>
                      <Badge variant="outline" className="bg-white/80">
                        {topic.delta}
                      </Badge>
                    </div>
                    <p className="text-sm leading-6 text-muted-foreground">
                      {topic.summary}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>

                <div className="grid gap-3 sm:grid-cols-[0.7fr_0.9fr_0.8fr]">
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      Volume
                    </p>
                    <p className="mt-2 text-xl font-semibold text-slate-950">
                      {topic.volume} emails
                    </p>
                  </div>
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      People driving it
                    </p>
                    <p className="mt-2 text-sm leading-6 text-foreground">
                      {topic.people.join(", ")}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-secondary/60 px-4 py-3">
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      Groups
                    </p>
                    <p className="mt-2 text-sm leading-6 text-foreground">
                      {topic.groups.join(", ")}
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
