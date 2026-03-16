import type { ApiMeta, DataSource, Direction, MetricPill } from "@/lib/contracts";
import type { EvidenceEmail as InternalEvidenceEmail } from "@/lib/backend-types";

export function buildContractMeta(params: {
  window: string;
  asOf: string;
  generatedAt?: string;
  source: string;
}): ApiMeta {
  return {
    window: params.window as ApiMeta["window"],
    asOf: params.asOf,
    generatedAt: params.generatedAt ?? new Date().toISOString(),
    dataSource: (params.source === "turbopuffer" ? "live" : "mock") as DataSource,
  };
}

export function toDirection(delta: number): Direction {
  if (delta > 0.1) {
    return "up";
  }

  if (delta < -0.1) {
    return "down";
  }

  return "flat";
}

export function formatPercent(value: number, digits = 1): string {
  return `${Number(value.toFixed(digits))}%`;
}

export function formatSignedPercent(value: number, digits = 1): string {
  const rounded = Number(value.toFixed(digits));
  return `${rounded >= 0 ? "+" : ""}${rounded}%`;
}

export function formatSignedCount(value: number): string {
  return `${value >= 0 ? "+" : ""}${value}`;
}

export function toMetricPill(
  label: string,
  value: string,
  change?: string,
  direction?: Direction,
): MetricPill {
  return { label, value, change, direction };
}

export function toContractEvidence(
  evidence: InternalEvidenceEmail[],
): Array<{
  id: string;
  subject: string;
  from: string;
  to: string[];
  cc: string[];
  sentAt: string;
  snippet: string;
  reason: string;
}> {
  return evidence.map((email) => ({
    id: email.id,
    subject: email.subject,
    from: email.from,
    to: email.to,
    cc: email.cc,
    sentAt: email.date,
    snippet: email.snippet,
    reason: email.reason,
  }));
}

export function severityFromScore(score: number): ApiMeta extends never
  ? never
  : "low" | "medium" | "high" | "critical" {
  if (score >= 85) {
    return "critical";
  }

  if (score >= 65) {
    return "high";
  }

  if (score >= 40) {
    return "medium";
  }

  return "low";
}
