import { buildDateHistogram } from "@/lib/analytics/aggregations";
import { computeBottleneckInsights } from "@/lib/analytics/bottlenecks";
import { computePeopleInsights } from "@/lib/analytics/people";
import { computeTopicInsights } from "@/lib/analytics/topics";
import { buildBriefSignalBundle } from "@/lib/brief/signals";
import type {
  InsightDetailResponse,
  RelatedInsight,
  TimelineEvent,
} from "@/lib/contracts";
import {
  buildContractMeta,
  severityFromScore,
  toContractEvidence,
  toMetricPill,
} from "@/lib/contracts/helpers";
import { getWindowEmailDataset } from "@/lib/data/emails";
import { getPersonDisplay } from "@/lib/utils/person";
import { detectTopic } from "@/lib/analytics/topics";
import { slugify } from "@/lib/utils/ids";

function histogramToTimeline(
  points: ReturnType<typeof buildDateHistogram>,
  detailPrefix: string,
): TimelineEvent[] {
  return points
    .filter((point) => point.count > 0)
    .map((point) => ({
      at: point.bucketStart,
      label: `${point.count} emails`,
      detail: `${detailPrefix} in the bucket starting ${point.bucketLabel}.`,
    }))
    .slice(0, 8);
}

function relatedFromIds(
  ids: string[],
  titleById: Map<string, { title: string; type: RelatedInsight["type"]; summary: string; score: number }>,
): RelatedInsight[] {
  return ids
    .map((id) => {
      const match = titleById.get(id);

      if (!match) {
        return null;
      }

      return {
        id,
        title: match.title,
        type: match.type,
        severity: severityFromScore(match.score),
        summary: match.summary,
      } satisfies RelatedInsight;
    })
    .filter((entry): entry is RelatedInsight => Boolean(entry))
    .slice(0, 4);
}

export async function buildLiveInsightDetailResponse(params: {
  id: string;
  window?: string | null;
  asOf?: string | null;
}): Promise<InsightDetailResponse | null> {
  const dataset = await getWindowEmailDataset(params);
  const people = computePeopleInsights({
    current: dataset.current,
    prior: dataset.prior,
    limit: 40,
  });
  const topics = computeTopicInsights(dataset.current, dataset.prior, 20);
  const bottlenecks = computeBottleneckInsights({
    current: dataset.current,
    prior: dataset.prior,
    limit: 20,
  });
  const brief = await buildBriefSignalBundle(params);
  const titleById = new Map<string, { title: string; type: RelatedInsight["type"]; summary: string; score: number }>();

  for (const person of people) {
    const display = getPersonDisplay(person.person, person.groupHint);
    titleById.set(person.id, {
      title: display.name,
      type: "people",
      summary: person.explanation,
      score: person.score,
    });
  }

  for (const topic of topics) {
    titleById.set(topic.id, {
      title: topic.label,
      type: "topic",
      summary: topic.summary,
      score: topic.risingScore * 7,
    });
  }

  for (const bottleneck of bottlenecks) {
    titleById.set(bottleneck.id, {
      title: bottleneck.title,
      type: "bottleneck",
      summary: bottleneck.summary,
      score: bottleneck.severity,
    });
  }

  const person = people.find((entry) => entry.id === params.id);

  if (person) {
    const display = getPersonDisplay(person.person, person.groupHint);
    const relevantEmails = dataset.current.filter((email) =>
      email.participants.includes(person.person),
    );
    const relatedIds = [
      ...topics
        .filter((topic) => topic.people.includes(person.person))
        .slice(0, 2)
        .map((topic) => topic.id),
      ...bottlenecks
        .filter((bottleneck) => bottleneck.impactedPeople.includes(person.person))
        .slice(0, 2)
        .map((bottleneck) => bottleneck.id),
    ];

    return {
      meta: buildContractMeta({
        window: dataset.bounds.window,
        asOf: dataset.bounds.asOf,
        source: dataset.meta.source,
      }),
      insight: {
        id: person.id,
        type: "people",
        title: `${display.name} is a key operating node`,
        summary: person.explanation,
        whyFlagged: [
          `Centrality score ${person.scores.centrality}/100.`,
          `Bridge score ${person.scores.bridge}/100.`,
          `Overload score ${person.scores.overload}/100.`,
        ],
        severity: severityFromScore(person.score),
        score: person.score,
        metrics: [
          toMetricPill("Current volume", `${person.emailCount}`),
          toMetricPill("Delta vs prior", `${person.metrics.deltaVsPrior}`),
          toMetricPill("Unique correspondents", `${person.metrics.uniqueCorrespondents}`),
          toMetricPill("Cross-group rate", `${person.metrics.crossGroupRate}%`),
        ],
        involvedPeople: [display.name],
        involvedGroups: person.groupHint ? [display.group] : [],
        timeline: histogramToTimeline(
          buildDateHistogram(relevantEmails, dataset.bounds),
          `${display.name} remained active`,
        ),
        supportingEmails: toContractEvidence(person.evidence),
        relatedInsights: relatedFromIds(relatedIds, titleById),
      },
    };
  }

  const topic = topics.find((entry) => entry.id === params.id);

  if (topic) {
    const relevantEmails = dataset.current.filter(
      (email) => detectTopic(email).key === params.id.replace(/^topic:/, ""),
    );

    return {
      meta: buildContractMeta({
        window: dataset.bounds.window,
        asOf: dataset.bounds.asOf,
        source: dataset.meta.source,
      }),
      insight: {
        id: topic.id,
        type: "topic",
        title: topic.label,
        summary: topic.summary,
        whyFlagged: [
          `${topic.currentCount} current-window emails are mapped to this topic.`,
          `${topic.delta} email delta versus the prior window.`,
        ],
        severity: severityFromScore(topic.risingScore * 8),
        score: topic.risingScore,
        metrics: [
          toMetricPill("Current volume", `${topic.currentCount}`),
          toMetricPill("Prior volume", `${topic.priorCount}`),
          toMetricPill("Delta", `${topic.delta}`),
        ],
        involvedPeople: topic.people.map((person) => getPersonDisplay(person).name),
        involvedGroups: topic.associatedGroups,
        timeline: histogramToTimeline(
          buildDateHistogram(relevantEmails, dataset.bounds),
          `${topic.label} activity stayed elevated`,
        ),
        supportingEmails: toContractEvidence(topic.evidence),
        relatedInsights: relatedFromIds(
          people
            .filter((entry) => topic.people.includes(entry.person))
            .slice(0, 3)
            .map((entry) => entry.id),
          titleById,
        ),
      },
    };
  }

  const bottleneck = bottlenecks.find((entry) => entry.id === params.id);

  if (bottleneck) {
    const relatedIds = [
      ...people
        .filter((entry) =>
          bottleneck.impactedPeople.some((person) => entry.person === person),
        )
        .slice(0, 2)
        .map((entry) => entry.id),
      ...topics
        .filter((entry) =>
          entry.people.some((person) => bottleneck.impactedPeople.includes(person)),
        )
        .slice(0, 2)
        .map((entry) => entry.id),
    ];

    return {
      meta: buildContractMeta({
        window: dataset.bounds.window,
        asOf: dataset.bounds.asOf,
        source: dataset.meta.source,
      }),
      insight: {
        id: bottleneck.id,
        type: "bottleneck",
        title: bottleneck.title,
        summary: bottleneck.summary,
        whyFlagged: bottleneck.whyFlagged,
        severity: severityFromScore(bottleneck.severity),
        score: bottleneck.severity,
        metrics: Object.entries(bottleneck.metrics)
          .slice(0, 4)
          .map(([label, value]) => toMetricPill(label, String(value))),
        involvedPeople: bottleneck.impactedPeople.map((person) => getPersonDisplay(person).name),
        involvedGroups: bottleneck.impactedGroups,
        timeline: histogramToTimeline(
          buildDateHistogram(
            dataset.current.filter((email) =>
              bottleneck.evidence.some((evidence) => evidence.id === email.id),
            ),
            dataset.bounds,
          ),
          `${bottleneck.title} remained active`,
        ),
        supportingEmails: toContractEvidence(bottleneck.evidence),
        relatedInsights: relatedFromIds(relatedIds, titleById),
      },
    };
  }

  const briefLinked = brief.recommendationCandidates.find((entry) => entry.id === params.id);

  if (briefLinked && briefLinked.linkedInsightIds.length > 0) {
    return buildLiveInsightDetailResponse({
      ...params,
      id: briefLinked.linkedInsightIds[0],
    });
  }

  const pairMatch = params.id.match(/^pair:(.+)$/);

  if (pairMatch) {
    const slug = pairMatch[1];
    const pairMap = dataset.current.reduce<
      Map<string, { people: [string, string]; emails: typeof dataset.current }>
    >((acc, email) => {
      const participants = Array.from(new Set(email.participants)).sort();

      for (let index = 0; index < participants.length; index += 1) {
        for (let otherIndex = index + 1; otherIndex < participants.length; otherIndex += 1) {
          const key = slugify(`${participants[index]}-${participants[otherIndex]}`);
          const existing = acc.get(key);

          if (existing) {
            existing.emails.push(email);
          } else {
            acc.set(key, {
              people: [participants[index], participants[otherIndex]],
              emails: [email],
            });
          }
        }
      }

      return acc;
    }, new Map());
    const pairData = pairMap.get(slug);

    if (pairData) {
      const [left, right] = pairData.people;

      return {
        meta: buildContractMeta({
          window: dataset.bounds.window,
          asOf: dataset.bounds.asOf,
          source: dataset.meta.source,
        }),
        insight: {
          id: params.id,
          type: "people",
          title: `${getPersonDisplay(left).name} and ${getPersonDisplay(right).name} form a concentrated coordination pair`,
          summary: "A meaningful share of current-window coordination condenses through this pair before routing outward.",
          whyFlagged: [
            `${pairData.emails.length} emails in the current window include both participants.`,
          ],
          severity: severityFromScore(pairData.emails.length * 10),
          score: pairData.emails.length,
          metrics: [
            toMetricPill("Pair volume", `${pairData.emails.length}`),
          ],
          involvedPeople: pairData.people.map((person) => getPersonDisplay(person).name),
          involvedGroups: [],
          timeline: histogramToTimeline(
            buildDateHistogram(pairData.emails, dataset.bounds),
            "The pair remained active",
          ),
          supportingEmails: toContractEvidence(
            pairData.emails.slice(0, 3).map((email) => ({
              id: email.id,
              date: email.date,
              subject: email.subject,
              snippet: email.snippet,
              from: email.from,
              to: email.to,
              cc: email.cc,
              participants: email.participants,
              reason: "Representative evidence for pair concentration.",
            })),
          ),
          relatedInsights: [],
        },
      };
    }
  }

  return null;
}
