"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { OverviewTrendPoint } from "@/lib/types";
import { formatCompactNumber, formatDateLabel, formatPercent } from "@/lib/utils";

export function TrendChartCard({
  title,
  description,
  data
}: {
  title: string;
  description: string;
  data: OverviewTrendPoint[];
}) {
  const latest = data[data.length - 1];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="gap-4 border-b border-border/60 pb-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <CardTitle className="text-2xl">{title}</CardTitle>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              {description}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-secondary/60 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Latest volume
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-950">
                {formatCompactNumber(latest.volume)}
              </p>
            </div>
            <div className="rounded-2xl bg-secondary/60 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Prior window
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-950">
                {formatCompactNumber(latest.priorVolume)}
              </p>
            </div>
            <div className="rounded-2xl bg-secondary/60 px-4 py-3">
              <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Cross-group rate
              </p>
              <p className="mt-2 text-xl font-semibold text-slate-950">
                {formatPercent(latest.crossGroupRate)}
              </p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[26rem] px-2 pb-4 pt-2 sm:px-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 10 }}>
              <defs>
                <linearGradient id="volumeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(148, 163, 184, 0.18)" vertical={false} />
              <XAxis
                axisLine={false}
                dataKey="date"
                tickFormatter={formatDateLabel}
                tickLine={false}
                tickMargin={12}
                stroke="rgba(100, 116, 139, 0.8)"
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 18,
                  border: "1px solid rgba(226, 232, 240, 0.9)",
                  background: "rgba(255,255,255,0.96)",
                  boxShadow: "0 12px 32px rgba(15, 23, 42, 0.12)"
                }}
                formatter={(value: number, name: string) => {
                  if (name === "crossGroupRate") {
                    return [formatPercent(value), "Cross-group rate"];
                  }

                  return [formatCompactNumber(value), name === "priorVolume" ? "Prior volume" : "Volume"];
                }}
                labelFormatter={(label) => formatDateLabel(String(label))}
              />
              <Area
                dataKey="volume"
                fill="url(#volumeFill)"
                fillOpacity={1}
                stroke="hsl(var(--chart-1))"
                strokeWidth={3}
                type="monotone"
              />
              <Line
                dataKey="priorVolume"
                dot={false}
                stroke="hsl(var(--chart-2))"
                strokeDasharray="5 5"
                strokeWidth={2}
                type="monotone"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
