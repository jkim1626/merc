import type { MetricPill } from "@/lib/types";

export function MetricPills({
  metrics
}: {
  metrics: MetricPill[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-full bg-secondary/70 px-3 py-1 text-xs font-medium text-secondary-foreground"
        >
          {metric.label}: {metric.value}
        </div>
      ))}
    </div>
  );
}
