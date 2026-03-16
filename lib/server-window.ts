import type { ApiMeta, DataSource, TrendPoint, WindowBounds, WindowValue } from "@/lib/backend-types";

const DAY_MS = 24 * 60 * 60 * 1000;

const WINDOW_TO_MS: Record<WindowValue, number> = {
  "24h": 1 * DAY_MS,
  "7d": 7 * DAY_MS,
  "14d": 14 * DAY_MS,
  "30d": 30 * DAY_MS,
  "90d": 90 * DAY_MS,
};

function parseAsOf(asOfRaw?: string | null): Date {
  if (!asOfRaw) {
    return new Date();
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(asOfRaw)) {
    const date = new Date(`${asOfRaw}T23:59:59.999Z`);

    if (!Number.isNaN(date.getTime())) {
      return date;
    }
  }

  const parsed = new Date(asOfRaw);

  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid asOf value: ${asOfRaw}`);
  }

  return parsed;
}

export function clampWindowValue(windowRaw?: string | null): WindowValue {
  if (!windowRaw) {
    return "7d";
  }

  if (windowRaw in WINDOW_TO_MS) {
    return windowRaw as WindowValue;
  }

  return "7d";
}

function bucketSizeForWindow(window: WindowValue): number {
  if (window === "24h") {
    return 6 * 60 * 60 * 1000;
  }

  if (window === "7d" || window === "14d") {
    return DAY_MS;
  }

  if (window === "30d") {
    return 2 * DAY_MS;
  }

  return 7 * DAY_MS;
}

export function resolveWindow(
  windowRaw?: string | null,
  asOfRaw?: string | null,
): WindowBounds {
  const window = clampWindowValue(windowRaw);
  const duration = WINDOW_TO_MS[window];
  const end = parseAsOf(asOfRaw);
  const start = new Date(end.getTime() - duration);
  const compareEnd = new Date(start);
  const compareStart = new Date(compareEnd.getTime() - duration);

  return {
    window,
    asOf: end.toISOString(),
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    compareStartDate: compareStart.toISOString(),
    compareEndDate: compareEnd.toISOString(),
    bucketSizeMs: bucketSizeForWindow(window),
  };
}

export function buildApiMeta(
  bounds: WindowBounds,
  params: {
    source: DataSource;
    sampled: boolean;
    sampleSize: number;
    currentEmailCount: number;
    priorEmailCount: number;
    warnings?: string[];
  },
): ApiMeta {
  return {
    window: bounds.window,
    asOf: bounds.asOf,
    startDate: bounds.startDate,
    endDate: bounds.endDate,
    compareStartDate: bounds.compareStartDate,
    compareEndDate: bounds.compareEndDate,
    source: params.source,
    sampled: params.sampled,
    sampleSize: params.sampleSize,
    currentEmailCount: params.currentEmailCount,
    priorEmailCount: params.priorEmailCount,
    warnings: params.warnings ?? [],
  };
}

function formatBucketLabel(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}

export function buildWindowBuckets(bounds: WindowBounds): TrendPoint[] {
  const start = new Date(bounds.startDate).getTime();
  const end = new Date(bounds.endDate).getTime();
  const buckets: TrendPoint[] = [];

  for (let cursor = start; cursor < end; cursor += bounds.bucketSizeMs) {
    buckets.push({
      bucketStart: new Date(cursor).toISOString(),
      bucketLabel: formatBucketLabel(cursor),
      count: 0,
    });
  }

  return buckets;
}
