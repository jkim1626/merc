import Turbopuffer from "@turbopuffer/turbopuffer";

import { getRuntimeConfig } from "@/lib/config";

const EMAIL_FIELDS = [
  "from",
  "to",
  "cc",
  "subject",
  "date",
  "body",
  "user",
  "folder",
  "message_id",
] as const;

type TurbopufferRow = Record<string, unknown>;

let cachedClient: Turbopuffer | null = null;

function getClient(): Turbopuffer {
  const config = getRuntimeConfig();

  if (!config.apiKey) {
    throw new Error("Turbopuffer API key is not configured.");
  }

  if (!cachedClient) {
    cachedClient = new Turbopuffer({
      apiKey: config.apiKey,
      region: config.region,
    });
  }

  return cachedClient;
}

function extractRows(result: unknown): TurbopufferRow[] {
  if (!result || typeof result !== "object") {
    return [];
  }

  const candidate = result as { rows?: unknown };

  if (Array.isArray(candidate.rows)) {
    return candidate.rows.filter(
      (row): row is TurbopufferRow => Boolean(row && typeof row === "object"),
    );
  }

  return [];
}

export interface TurbopufferQueryResult {
  rows: TurbopufferRow[];
  sampled: boolean;
}

export async function queryEmailsByDateRange(params: {
  startDate: string;
  endDate: string;
  limit: number;
}): Promise<TurbopufferQueryResult> {
  const config = getRuntimeConfig();
  const client = getClient();
  const namespace = client.namespace(config.namespace);
  const pageSize = Math.min(params.limit, 500);
  const rows: TurbopufferRow[] = [];
  let cursorEnd = params.endDate;
  let sampled = false;
  let exhausted = false;

  while (!exhausted && rows.length < params.limit) {
    const result = await namespace.query({
      top_k: Math.min(pageSize, params.limit - rows.length),
      rank_by: ["date", "desc"],
      filters: [
        "And",
        [
          ["date", "Gte", params.startDate],
          ["date", "Lt", cursorEnd],
        ],
      ],
      include_attributes: [...EMAIL_FIELDS],
    } as never);
    const pageRows = extractRows(result);

    if (pageRows.length === 0) {
      break;
    }

    rows.push(...pageRows);

    if (pageRows.length < pageSize) {
      exhausted = true;
      break;
    }

    const lastRow = pageRows[pageRows.length - 1];
    const lastDate = typeof lastRow?.date === "string" ? lastRow.date : undefined;

    if (!lastDate || lastDate >= cursorEnd) {
      sampled = true;
      break;
    }

    cursorEnd = lastDate;
  }

  return {
    rows,
    sampled: sampled || rows.length >= params.limit,
  };
}
