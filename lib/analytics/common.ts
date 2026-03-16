import { buildDateHistogram } from "@/lib/analytics/aggregations";
import type {
  NormalizedEmail,
  PersonActivityStats,
  TrendPoint,
  WindowBounds,
} from "@/lib/backend-types";

export function safePercent(numerator: number, denominator: number): number {
  if (denominator === 0) {
    return 0;
  }

  return (numerator / denominator) * 100;
}

export function round(value: number): number {
  return Number(value.toFixed(1));
}

export function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export function dominantGroup(stats: PersonActivityStats): string | undefined {
  return Array.from(stats.groupCounts.entries()).sort(
    (left, right) => right[1] - left[1],
  )[0]?.[0];
}

export function topParticipants(emails: NormalizedEmail[], limit = 3): string[] {
  const counts = new Map<string, number>();

  for (const email of emails) {
    for (const participant of email.participants) {
      counts.set(participant, (counts.get(participant) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .sort((left, right) => right[1] - left[1])
    .slice(0, limit)
    .map(([participant]) => participant);
}

export function topGroups(emails: NormalizedEmail[], limit = 3): string[] {
  const counts = new Map<string, number>();

  for (const email of emails) {
    for (const group of email.groupHints) {
      counts.set(group, (counts.get(group) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .sort((left, right) => right[1] - left[1])
    .slice(0, limit)
    .map(([group]) => group);
}

export function timelineForEmails(
  emails: NormalizedEmail[],
  bounds: WindowBounds,
): TrendPoint[] {
  return buildDateHistogram(emails, bounds);
}

export function normalizeToHundred(raw: number, max: number): number {
  if (max <= 0) {
    return 0;
  }

  return round(clamp((raw / max) * 100, 0, 100));
}
