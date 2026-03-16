import type { InsightType } from "@/lib/backend-types";

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function buildInsightId(type: InsightType, key: string): string {
  return `${type}:${slugify(key)}`;
}

export function buildSyntheticEmailId(parts: string[]): string {
  return slugify(parts.join("-"));
}
