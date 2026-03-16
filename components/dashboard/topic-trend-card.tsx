"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { TopicTrendSeries } from "@/lib/types";
import { formatDateLabel } from "@/lib/utils";

const chartColors = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))"
];

function buildChartData(series: TopicTrendSeries[]) {
  const dateMap = new Map<string, Record<string, number | string>>();

  series.forEach((topicSeries) => {
    topicSeries.points.forEach((point) => {
      const row = dateMap.get(point.date) ?? { date: point.date };
      row[topicSeries.topicId] = point.volume;
      dateMap.set(point.date, row);
    });
  });

  return Array.from(dateMap.values()).sort((a, b) =>
    String(a.date).localeCompare(String(b.date))
  );
}

export function TopicTrendCard({
  title,
  description,
  series
}: {
  title: string;
  description: string;
  series: TopicTrendSeries[];
}) {
  const chartData = buildChartData(series);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="space-y-3 border-b border-border/60 pb-5">
        <CardTitle className="text-2xl">{title}</CardTitle>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </CardHeader>
      <CardContent className="space-y-5 p-6">
        <div className="flex flex-wrap gap-3">
          {series.map((item, index) => (
            <div
              key={item.topicId}
              className="inline-flex items-center gap-2 rounded-full bg-secondary/70 px-3 py-1 text-xs font-medium text-secondary-foreground"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: chartColors[index % chartColors.length] }}
              />
              {item.topicName}
            </div>
          ))}
        </div>
        <div className="h-[22rem]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
                labelFormatter={(label) => formatDateLabel(String(label))}
              />
              {series.map((item, index) => (
                <Line
                  key={item.topicId}
                  dataKey={item.topicId}
                  dot={false}
                  name={item.topicName}
                  stroke={chartColors[index % chartColors.length]}
                  strokeWidth={3}
                  type="monotone"
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
