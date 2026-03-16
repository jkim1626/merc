export const WINDOW_OPTIONS = ["24h", "7d", "30d", "90d"] as const;

export type WindowOption = (typeof WINDOW_OPTIONS)[number];

export interface DashboardQuery {
  window: WindowOption;
  asOf?: string;
}

export interface DashboardSearchParams {
  window?: string | string[];
  asOf?: string | string[];
}

function firstValue(value?: string | string[]) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function parseWindow(value?: string): WindowOption {
  if (value && WINDOW_OPTIONS.includes(value as WindowOption)) {
    return value as WindowOption;
  }

  return "7d";
}

export function parseAsOf(value?: string) {
  if (!value) {
    return undefined;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed.toISOString();
}

export function readDashboardQuery(
  searchParams?: DashboardSearchParams
): DashboardQuery {
  return {
    window: parseWindow(firstValue(searchParams?.window)),
    asOf: parseAsOf(firstValue(searchParams?.asOf))
  };
}

export function toQueryString(query: DashboardQuery) {
  const params = new URLSearchParams();
  params.set("window", query.window);

  if (query.asOf) {
    params.set("asOf", query.asOf);
  }

  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}

export function buildDashboardHref(path: string, query: DashboardQuery) {
  return `${path}${toQueryString(query)}`;
}
