import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { InsightSummary } from "@/lib/types";

const severityVariant = {
  critical: "critical",
  high: "high",
  medium: "medium",
  low: "low"
} as const;

export function InsightCard({
  insight,
  href
}: {
  insight: InsightSummary;
  href: string;
}) {
  return (
    <Link href={href} className="block">
      <Card className="h-full transition-transform duration-200 hover:-translate-y-1">
        <CardHeader className="gap-4">
          <div className="flex items-start justify-between gap-4">
            <Badge variant={severityVariant[insight.severity]}>{insight.severity}</Badge>
            <div className="rounded-full bg-secondary p-2 text-secondary-foreground">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-xl leading-tight">{insight.title}</CardTitle>
            <p className="text-sm leading-6 text-muted-foreground">{insight.summary}</p>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {insight.metrics.map((metric) => (
              <div
                key={metric.label}
                className="rounded-full bg-secondary/70 px-3 py-1 text-xs font-medium text-secondary-foreground"
              >
                {metric.label}: {metric.value}
              </div>
            ))}
          </div>
          <ul className="space-y-2 text-sm leading-6 text-muted-foreground">
            {insight.whyFlagged.slice(0, 2).map((reason) => (
              <li key={reason} className="flex gap-3">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-accent" />
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </Link>
  );
}
