import { buildEntityCoOccurrence } from "@/lib/analytics/aggregations";
import { round, safePercent } from "@/lib/analytics/common";
import { computePeopleInsights } from "@/lib/analytics/people";
import { getWindowEmailDataset } from "@/lib/data/emails";
import type { CommunicationPair, PeopleResponse, PersonRankingEntry } from "@/lib/contracts";
import {
  buildContractMeta,
  formatPercent,
  formatSignedCount,
  severityFromScore,
  toDirection,
  toMetricPill,
} from "@/lib/contracts/helpers";
import { externalPersonId, getPersonDisplay } from "@/lib/utils/person";
import { slugify } from "@/lib/utils/ids";

function toRankingEntry(
  person: ReturnType<typeof computePeopleInsights>[number],
  totalEmails: number,
): PersonRankingEntry {
  const display = getPersonDisplay(person.person, person.groupHint);
  const communicationShare = round(safePercent(person.emailCount, Math.max(totalEmails, 1)));
  const deltaVsPrior = Number(person.metrics.deltaVsPrior ?? 0);
  const riskLabel = severityFromScore(person.scores.overload * 10);

  return {
    id: externalPersonId(person.person),
    name: display.name,
    title: display.title,
    group: display.group,
    centralityScore: round(person.scores.centrality / 10),
    bridgeScore: round(person.scores.bridge / 10),
    overloadScore: round(person.scores.overload / 10),
    communicationShare,
    rationale: person.explanation,
    metrics: [
      toMetricPill("Message volume", `${person.emailCount}`),
      toMetricPill(
        "Delta vs prior",
        formatSignedCount(deltaVsPrior),
        undefined,
        toDirection(deltaVsPrior),
      ),
      toMetricPill("Concentration risk", riskLabel),
    ],
    insightId: person.id,
  };
}

function buildTopPairs(
  emails: Awaited<ReturnType<typeof getWindowEmailDataset>>["current"],
  totalEmails: number,
): CommunicationPair[] {
  return Array.from(buildEntityCoOccurrence(emails).entries())
    .map(([pair, volume]) => {
      const [left, right] = pair.split("|");
      const leftDisplay = getPersonDisplay(left);
      const rightDisplay = getPersonDisplay(right);
      const concentration = round(safePercent(volume, Math.max(totalEmails, 1)));
      const lead = concentration >= 20 ? "A large share" : "A meaningful share";

      return {
        id: `pair-${slugify(`${left}-${right}`)}`,
        people: [leftDisplay.name, rightDisplay.name] as [string, string],
        volume,
        concentration,
        summary: `${lead} of current-window coordination is concentrated in this pair.`,
        insightId: `pair:${slugify(`${left}-${right}`)}`,
      };
    })
    .sort((left, right) => right.volume - left.volume)
    .slice(0, 6);
}

export async function buildLivePeopleResponse(params: {
  window?: string | null;
  asOf?: string | null;
}): Promise<PeopleResponse> {
  const dataset = await getWindowEmailDataset(params);
  const insights = computePeopleInsights({
    current: dataset.current,
    prior: dataset.prior,
    limit: 40,
  });
  const entries = insights.map((person) => toRankingEntry(person, dataset.current.length));
  const mostCentral = entries
    .slice()
    .sort((left, right) => right.centralityScore - left.centralityScore)
    .slice(0, 5);
  const bridgePeople = entries
    .slice()
    .sort((left, right) => right.bridgeScore - left.bridgeScore)
    .slice(0, 5);
  const overloadedPeople = entries
    .slice()
    .sort((left, right) => right.overloadScore - left.overloadScore)
    .slice(0, 5);

  return {
    meta: buildContractMeta({
      window: dataset.bounds.window,
      asOf: dataset.bounds.asOf,
      source: dataset.meta.source,
    }),
    mostCentral,
    bridgePeople,
    overloadedPeople,
    topPairs: buildTopPairs(dataset.current, dataset.current.length),
  };
}
