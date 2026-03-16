import { getRuntimeConfig } from "@/lib/config";
import { buildMockWindowDataset } from "@/lib/mock/emails";
import { queryEmailsByDateRange } from "@/lib/turbopuffer";
import type { NormalizedEmail, WindowedEmailDataset } from "@/lib/backend-types";
import { normalizeEmailRecord } from "@/lib/utils/email";
import { buildApiMeta, resolveWindow } from "@/lib/server-window";

async function fetchNormalizedEmails(
  startDate: string,
  endDate: string,
  limit: number,
): Promise<{ emails: NormalizedEmail[]; sampled: boolean }> {
  const result = await queryEmailsByDateRange({
    startDate,
    endDate,
    limit,
  });

  return {
    emails: result.rows
      .map((row) => normalizeEmailRecord(row))
      .filter((row): row is NormalizedEmail => Boolean(row)),
    sampled: result.sampled,
  };
}

function limitForWindow(window: WindowedEmailDataset["bounds"]["window"], baseline: number): number {
  if (window === "24h") {
    return Math.max(500, Math.floor(baseline * 0.75));
  }

  if (window === "7d") {
    return baseline;
  }

  if (window === "30d") {
    return baseline * 2;
  }

  if (window === "90d") {
    return baseline * 3;
  }

  return baseline;
}

export async function getWindowEmailDataset(params: {
  window?: string | null;
  asOf?: string | null;
}): Promise<WindowedEmailDataset> {
  const config = getRuntimeConfig();
  const bounds = resolveWindow(params.window, params.asOf);
  const emailLimit = limitForWindow(bounds.window, config.maxEmailsPerWindow);

  if (config.useMocks) {
    return buildMockWindowDataset(bounds, [
      "Using mock data because Turbopuffer credentials are not configured.",
    ]);
  }

  try {
    const [currentResult, priorResult] = await Promise.all([
      fetchNormalizedEmails(
        bounds.startDate,
        bounds.endDate,
        emailLimit,
      ),
      fetchNormalizedEmails(
        bounds.compareStartDate,
        bounds.compareEndDate,
        emailLimit,
      ),
    ]);

    return {
      bounds,
      meta: buildApiMeta(bounds, {
        source: "turbopuffer",
        sampled: currentResult.sampled || priorResult.sampled,
        sampleSize: currentResult.emails.length + priorResult.emails.length,
        currentEmailCount: currentResult.emails.length,
        priorEmailCount: priorResult.emails.length,
      }),
      current: currentResult.emails,
      prior: priorResult.emails,
    };
  } catch (error) {
    if (!config.fallbackToMock) {
      throw error;
    }

    const message =
      error instanceof Error
        ? error.message
        : "Unknown Turbopuffer error; using mock fallback.";

    return buildMockWindowDataset(bounds, [
      `Fell back to mock data after Turbopuffer query failure: ${message}`,
    ]);
  }
}
