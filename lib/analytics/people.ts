import { aggregatePeopleActivity } from "@/lib/analytics/aggregations";
import {
  dominantGroup,
  normalizeToHundred,
  round,
  safePercent,
} from "@/lib/analytics/common";
import { selectEvidence } from "@/lib/analytics/evidence";
import { getWindowEmailDataset } from "@/lib/data/emails";
import type { PeopleResponse, PersonInsight, PersonPreview } from "@/lib/backend-types";
import { buildInsightId } from "@/lib/utils/ids";

interface PersonRow {
  person: string;
  groupHint?: string;
  emailCount: number;
  sentCount: number;
  receivedCount: number;
  ccCount: number;
  urgentCount: number;
  totalTouchpoints: number;
  uniqueCorrespondents: number;
  crossGroupEmailCount: number;
  groupSpan: number;
  priorEmailCount: number;
  rawCentrality: number;
  rawBridge: number;
  rawOverload: number;
}

function buildPersonRows(
  currentStats: ReturnType<typeof aggregatePeopleActivity>,
  priorStats: ReturnType<typeof aggregatePeopleActivity>,
): PersonRow[] {
  return Array.from(currentStats.values())
    .filter((stats) => stats.person !== "unknown@unknown.invalid")
    .map((stats) => {
      const groupHint = dominantGroup(stats);
      const priorEmailCount = priorStats.get(stats.person)?.emailCount ?? 0;
      const uniqueCorrespondents = stats.uniqueCorrespondents.size;
      const groupSpan = stats.groupCounts.size;
      const rawCentrality =
        stats.totalTouchpoints + uniqueCorrespondents * 2 + stats.ccCount;
      const rawBridge =
        stats.crossGroupEmailCount * 3 + groupSpan * 4 + uniqueCorrespondents;
      const rawOverload =
        stats.emailCount * 2 + stats.urgentCount * 3 + uniqueCorrespondents;

      return {
        person: stats.person,
        groupHint,
        emailCount: stats.emailCount,
        sentCount: stats.sentCount,
        receivedCount: stats.receivedCount,
        ccCount: stats.ccCount,
        urgentCount: stats.urgentCount,
        totalTouchpoints: stats.totalTouchpoints,
        uniqueCorrespondents,
        crossGroupEmailCount: stats.crossGroupEmailCount,
        groupSpan,
        priorEmailCount,
        rawCentrality,
        rawBridge,
        rawOverload,
      };
    });
}

function weightedScore(row: PersonInsight): number {
  return round(
    row.scores.centrality * 0.45 +
      row.scores.bridge * 0.3 +
      row.scores.overload * 0.25,
  );
}

export function computePeopleInsights(params: {
  current: Awaited<ReturnType<typeof getWindowEmailDataset>>["current"];
  prior: Awaited<ReturnType<typeof getWindowEmailDataset>>["prior"];
  limit?: number;
}): PersonInsight[] {
  const currentStats = aggregatePeopleActivity(params.current);
  const priorStats = aggregatePeopleActivity(params.prior);
  const rows = buildPersonRows(currentStats, priorStats);
  const maxCentrality = Math.max(...rows.map((row) => row.rawCentrality), 0);
  const maxBridge = Math.max(...rows.map((row) => row.rawBridge), 0);
  const maxOverload = Math.max(...rows.map((row) => row.rawOverload), 0);

  return rows
    .map((row) => {
      const centrality = normalizeToHundred(row.rawCentrality, maxCentrality);
      const bridge = normalizeToHundred(row.rawBridge, maxBridge);
      const overload = normalizeToHundred(row.rawOverload, maxOverload);
      const explanation = `${row.sentCount} sent, ${
        row.receivedCount + row.ccCount
      } received or copied, ${row.uniqueCorrespondents} distinct correspondents across ${row.groupSpan} inferred groups.`;

      const insight: PersonInsight = {
        id: buildInsightId("person", row.person),
        person: row.person,
        groupHint: row.groupHint,
        emailCount: row.emailCount,
        totalTouchpoints: row.totalTouchpoints,
        sentCount: row.sentCount,
        receivedCount: row.receivedCount,
        score: 0,
        explanation,
        scores: {
          centrality,
          bridge,
          overload,
        },
        metrics: {
          emailCount: row.emailCount,
          priorEmailCount: row.priorEmailCount,
          deltaVsPrior: row.emailCount - row.priorEmailCount,
          sentCount: row.sentCount,
          receivedCount: row.receivedCount,
          ccCount: row.ccCount,
          urgentCount: row.urgentCount,
          totalTouchpoints: row.totalTouchpoints,
          uniqueCorrespondents: row.uniqueCorrespondents,
          crossGroupEmailCount: row.crossGroupEmailCount,
          crossGroupRate: round(
            safePercent(row.crossGroupEmailCount, Math.max(row.emailCount, 1)),
          ),
          groupSpan: row.groupSpan,
        },
        evidence: selectEvidence(
          params.current.filter((email) => email.participants.includes(row.person)),
          {
            reason: `Representative evidence for ${row.person}.`,
            people: [row.person],
            groups: row.groupHint ? [row.groupHint] : [],
            limit: 3,
          },
        ),
      };

      insight.score = weightedScore(insight);
      return insight;
    })
    .sort((left, right) => right.score - left.score)
    .slice(0, params.limit ?? 25);
}

export function toPersonPreviews(people: PersonInsight[], limit = 5): PersonPreview[] {
  return people.slice(0, limit);
}

export async function buildPeopleResponse(params: {
  window?: string | null;
  asOf?: string | null;
  limit?: number;
}): Promise<PeopleResponse> {
  const dataset = await getWindowEmailDataset(params);

  return {
    meta: dataset.meta,
    people: computePeopleInsights({
      current: dataset.current,
      prior: dataset.prior,
      limit: params.limit,
    }),
  };
}
