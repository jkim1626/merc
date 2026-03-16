import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { OverviewKpi } from "@/lib/types";

const directionIcons = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  flat: ArrowRight
} as const;

const directionStyles = {
  up: "text-emerald-700 bg-emerald-50",
  down: "text-red-700 bg-red-50",
  flat: "text-slate-700 bg-slate-100"
} as const;

export function KpiStatCard({ kpi }: { kpi: OverviewKpi }) {
  const Icon = directionIcons[kpi.direction];

  return (
    <Card className="h-full">
      <CardContent className="flex h-full flex-col justify-between gap-6 p-6">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
            {kpi.label}
          </p>
          <p className="font-display text-4xl leading-none text-slate-950">
            {kpi.value}
          </p>
        </div>
        <div className="space-y-3">
          <div
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${directionStyles[kpi.direction]}`}
          >
            <Icon className="h-4 w-4" />
            {kpi.delta}
          </div>
          <p className="text-sm leading-6 text-muted-foreground">{kpi.description}</p>
        </div>
      </CardContent>
    </Card>
  );
}
