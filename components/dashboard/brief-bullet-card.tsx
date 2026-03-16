import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { BriefBullet } from "@/lib/types";
import type { DashboardQuery } from "@/lib/window";
import { buildDashboardHref } from "@/lib/window";

const severityVariant = {
  critical: "critical",
  high: "high",
  medium: "medium",
  low: "low"
} as const;

export function BriefBulletCard({
  bullet,
  query
}: {
  bullet: BriefBullet;
  query: DashboardQuery;
}) {
  const primaryInsightId = bullet.linkedInsightIds[0];

  return (
    <Link
      href={buildDashboardHref(`/insights/${primaryInsightId}`, query)}
      className="block rounded-[1.35rem] border border-border/60 bg-white/70 p-5 transition-colors hover:bg-white"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={severityVariant[bullet.severity]}>{bullet.severity}</Badge>
            {bullet.linkedInsightIds.length > 1 ? (
              <Badge variant="outline" className="bg-white/80">
                +{bullet.linkedInsightIds.length - 1} related
              </Badge>
            ) : null}
          </div>
          <h3 className="text-xl leading-tight">{bullet.title}</h3>
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
            {bullet.summary}
          </p>
        </div>
        <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
      </div>

      {bullet.metricChips.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {bullet.metricChips.map((chip) => (
            <div
              key={chip.label}
              className="rounded-full bg-secondary/70 px-3 py-1 text-xs font-medium text-secondary-foreground"
            >
              {chip.label}: {chip.value}
            </div>
          ))}
        </div>
      ) : null}

      <ul className="mt-4 space-y-2 text-sm leading-6 text-muted-foreground">
        {bullet.why.slice(0, 2).map((reason) => (
          <li key={reason} className="flex gap-3">
            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{reason}</span>
          </li>
        ))}
      </ul>

      <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-accent">
        {bullet.primaryEvidenceEmailIds.length} evidence emails
      </p>
    </Link>
  );
}
