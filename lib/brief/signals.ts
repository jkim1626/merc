import { countCrossGroupEmails, countUrgentEmails } from "@/lib/analytics/aggregations";
import { clamp, round, safePercent } from "@/lib/analytics/common";
import { computeBottleneckInsights } from "@/lib/analytics/bottlenecks";
import { computePeopleInsights } from "@/lib/analytics/people";
import { computeTopicInsights } from "@/lib/analytics/topics";
import { getWindowEmailDataset } from "@/lib/data/emails";
import type {
  BriefBullet,
  BriefMetricChip,
  BriefResponse,
  BriefSeverity,
  BottleneckInsight,
  EvidenceEmail,
  PersonInsight,
  RecommendedAction,
  TopicInsight,
} from "@/lib/backend-types";
import { getPersonDisplay } from "@/lib/utils/person";

export interface BriefSignalCandidate extends BriefBullet {
  category: "companyHealth" | "whatChanged";
  score: number;
  owners: string[];
  evidence: EvidenceEmail[];
}

export interface BriefSignalBundle {
  meta: BriefResponse["meta"];
  companyHealth: BriefBullet[];
  whatChanged: BriefBullet[];
  recommendationCandidates: BriefSignalCandidate[];
  topPeople: PersonInsight[];
  topTopics: TopicInsight[];
  topBottlenecks: BottleneckInsight[];
}

function severityFromScore(score: number): BriefSeverity {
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

function compactEvidenceIds(evidence: EvidenceEmail[]): string[] {
  return evidence.slice(0, 3).map((email) => email.id);
}

function createSignal(input: {
  id: string;
  category: "companyHealth" | "whatChanged";
  score: number;
  title: string;
  summary: string;
  why: string[];
  metricChips: BriefMetricChip[];
  linkedInsightIds: string[];
  evidence: EvidenceEmail[];
  owners?: string[];
}): BriefSignalCandidate {
  return {
    id: input.id,
    category: input.category,
    score: round(clamp(input.score, 0, 100)),
    title: input.title,
    summary: input.summary,
    severity: severityFromScore(input.score),
    why: input.why.slice(0, 3),
    metricChips: input.metricChips.slice(0, 3),
    linkedInsightIds: Array.from(new Set(input.linkedInsightIds)).filter(Boolean).slice(0, 4),
    primaryEvidenceEmailIds: compactEvidenceIds(input.evidence),
    owners: Array.from(new Set(input.owners ?? [])).filter(Boolean).slice(0, 3),
    evidence: input.evidence.slice(0, 3),
  };
}

function pickBridgePeople(people: PersonInsight[]): string[] {
  return people
    .slice()
    .sort((left, right) => right.scores.bridge - left.scores.bridge)
    .slice(0, 2)
    .map((person) => getPersonDisplay(person.person, person.groupHint).name);
}

function makeFallbackAction(signal: BriefSignalCandidate): RecommendedAction {
  const focus = signal.title.replace(/\.$/, "");
  const leadOwner = signal.owners[0];
  const severity = signal.severity;

  if (signal.linkedInsightIds.some((id) => id.startsWith("person:"))) {
    return {
      id: `action-${signal.id}`,
      title: leadOwner
        ? `Load-balance approvals away from ${leadOwner}`
        : "Load-balance approval traffic away from a single bottleneck",
      summary:
        "Delegate non-critical approvals and updates so one overloaded node does not slow decision flow across the company.",
      severity,
      executiveSummary:
        "Reduce dependence on one executive node so urgent decisions can move without waiting for a single inbox.",
      whyNow: signal.why,
      steps: [
        "Route routine approvals to a named deputy for this window.",
        "Keep only high-severity decisions on the executive escalation path.",
        "Review the delegated queue after 24 hours and re-escalate only unresolved items.",
      ],
      owners: signal.owners,
      timeHorizon: "short",
      projectedLatency: "24-48 hours",
      escalationPath: signal.owners.length > 0 ? signal.owners : undefined,
      linkedInsightIds: signal.linkedInsightIds,
      primaryEvidenceEmailIds: signal.primaryEvidenceEmailIds,
    };
  }

  if (signal.linkedInsightIds.some((id) => id.startsWith("bottleneck:"))) {
    return {
      id: `action-${signal.id}`,
      title: `Run a same-day unblock on ${focus.toLowerCase()}`,
      summary:
        "Name a single owner, set a deadline, and force any finance, legal, or executive dependencies into one short decision path.",
      severity,
      executiveSummary:
        "Collapse the bottleneck into one short decision chain with an explicit owner and deadline.",
      whyNow: signal.why,
      steps: [
        "Assign one owner for the blocked chain today.",
        "Set a single deadline for legal, finance, and executive inputs.",
        "Escalate only unresolved points instead of replaying the full thread.",
      ],
      owners: signal.owners,
      timeHorizon: "short",
      projectedLatency: "Same day",
      escalationPath: signal.owners.length > 0 ? signal.owners : undefined,
      linkedInsightIds: signal.linkedInsightIds,
      primaryEvidenceEmailIds: signal.primaryEvidenceEmailIds,
    };
  }

  if (signal.linkedInsightIds.some((id) => id.startsWith("topic:"))) {
    return {
      id: `action-${signal.id}`,
      title: `Assign a single owner to ${focus.toLowerCase()}`,
      summary:
        "Consolidate updates, message discipline, and follow-through under one executive owner so the topic does not fragment across teams.",
      severity,
      executiveSummary:
        "Give the issue one accountable owner so the company responds as one operating unit.",
      whyNow: signal.why,
      steps: [
        "Assign one executive owner for the topic this window.",
        "Require one daily operating summary instead of parallel updates.",
        "Escalate only exceptions that change the risk posture or external message.",
      ],
      owners: signal.owners,
      timeHorizon: "short",
      projectedLatency: "This week",
      escalationPath: signal.owners.length > 0 ? signal.owners : undefined,
      linkedInsightIds: signal.linkedInsightIds,
      primaryEvidenceEmailIds: signal.primaryEvidenceEmailIds,
    };
  }

  return {
    id: `action-${signal.id}`,
    title: `Address ${focus.toLowerCase()}`,
    summary:
      "Set an explicit owner and next checkpoint so the issue is handled as an operating decision rather than passive email traffic.",
    severity,
    executiveSummary:
      "Turn the signal into a named operating action with clear ownership and a next checkpoint.",
    whyNow: signal.why,
    steps: [
      "Name one accountable owner.",
      "Set the next decision checkpoint and deadline.",
      "Re-escalate only if the signal worsens or the deadline slips.",
    ],
    owners: signal.owners,
    timeHorizon: severity === "critical" || severity === "high" ? "short" : "medium",
    linkedInsightIds: signal.linkedInsightIds,
    primaryEvidenceEmailIds: signal.primaryEvidenceEmailIds,
  };
}

export function buildDeterministicRecommendedActions(
  candidates: BriefSignalCandidate[],
): RecommendedAction[] {
  const actions = candidates
    .slice()
    .sort((left, right) => right.score - left.score)
    .map(makeFallbackAction);
  const seen = new Set<string>();

  return actions.filter((action) => {
    const key = action.linkedInsightIds[0] ?? action.title;

    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  }).slice(0, 5);
}

export async function buildBriefSignalBundle(params: {
  window?: string | null;
  asOf?: string | null;
}): Promise<BriefSignalBundle> {
  const dataset = await getWindowEmailDataset(params);
  const topPeople = computePeopleInsights({
    current: dataset.current,
    prior: dataset.prior,
    limit: 8,
  });
  const topTopics = computeTopicInsights(dataset.current, dataset.prior, 8);
  const topBottlenecks = computeBottleneckInsights({
    current: dataset.current,
    prior: dataset.prior,
    limit: 8,
  });
  const topPerson = topPeople[0];
  const topTopic = topTopics[0];
  const topBottleneck = topBottlenecks[0];
  const currentCrossGroupRate = safePercent(
    countCrossGroupEmails(dataset.current),
    Math.max(dataset.current.length, 1),
  );
  const priorCrossGroupRate = safePercent(
    countCrossGroupEmails(dataset.prior),
    Math.max(dataset.prior.length, 1),
  );
  const crossGroupDelta = round(currentCrossGroupRate - priorCrossGroupRate);
  const urgentDelta =
    countUrgentEmails(dataset.current) - countUrgentEmails(dataset.prior);
  const companyHealthCandidates: BriefSignalCandidate[] = [];
  const whatChangedCandidates: BriefSignalCandidate[] = [];

  if (topPerson) {
    const involvementShare = safePercent(topPerson.emailCount, dataset.current.length);
    const display = getPersonDisplay(topPerson.person, topPerson.groupHint);

    companyHealthCandidates.push(
      createSignal({
        id: "brief-health-concentration",
        category: "companyHealth",
        score: 35 + involvementShare,
        title: `Decision flow is concentrated around ${display.name}`,
        summary: `${display.name} appears in ${round(
          involvementShare,
        )}% of current-window emails, creating execution risk if one leader becomes a gatekeeper.`,
        why: [
          `${topPerson.emailCount} current-window emails involve ${display.name}.`,
          `${topPerson.metrics.uniqueCorrespondents} distinct correspondents depend on this node.`,
          `${topPerson.metrics.deltaVsPrior} more emails than the prior window touched this leader.`,
        ],
        metricChips: [
          { label: "Leader Share", value: `${round(involvementShare)}%` },
          {
            label: "Delta vs Prior",
            value: `${Number(topPerson.metrics.deltaVsPrior) >= 0 ? "+" : ""}${topPerson.metrics.deltaVsPrior}`,
          },
          { label: "Bridge Score", value: `${topPerson.scores.bridge}` },
        ],
        linkedInsightIds: [
          topPerson.id,
          ...topBottlenecks
            .filter((entry) => entry.impactedPeople.includes(topPerson.person))
            .map((entry) => entry.id),
        ],
        evidence: topPerson.evidence,
        owners: [display.name],
      }),
    );

    if (Number(topPerson.metrics.deltaVsPrior) > 0) {
      whatChangedCandidates.push(
        createSignal({
          id: "brief-change-centrality",
          category: "whatChanged",
          score: 40 + topPerson.scores.centrality * 0.4,
          title: `${display.name} became more central to the operating flow`,
          summary: `${display.name} handled ${
            topPerson.metrics.deltaVsPrior
          } more emails than the prior window, increasing concentration risk.`,
          why: [
            `${topPerson.metrics.deltaVsPrior} additional emails versus the prior window.`,
            `${topPerson.scores.centrality} centrality score and ${topPerson.scores.overload} overload score in the current window.`,
          ],
          metricChips: [
            {
              label: "Delta",
              value: `${Number(topPerson.metrics.deltaVsPrior) >= 0 ? "+" : ""}${topPerson.metrics.deltaVsPrior}`,
            },
            { label: "Centrality", value: `${topPerson.scores.centrality}` },
          ],
          linkedInsightIds: [topPerson.id],
          evidence: topPerson.evidence,
          owners: [display.name],
        }),
      );
    }
  }

  if (topBottleneck) {
    const bottleneckOwners = topBottleneck.impactedPeople.map((person) =>
      getPersonDisplay(person).name,
    );
    companyHealthCandidates.push(
      createSignal({
        id: `brief-health-${topBottleneck.id}`,
        category: "companyHealth",
        score: topBottleneck.severity,
        title: topBottleneck.title,
        summary: topBottleneck.summary,
        why: topBottleneck.whyFlagged,
        metricChips: Object.entries(topBottleneck.metrics)
          .slice(0, 3)
          .map(([label, value]) => ({
            label,
            value: String(value),
          })),
        linkedInsightIds: [topBottleneck.id],
        evidence: topBottleneck.evidence,
        owners: bottleneckOwners,
      }),
    );

    const deltaMetric = Number(topBottleneck.metrics.deltaVsPrior ?? 0);

    if (deltaMetric > 0) {
      whatChangedCandidates.push(
        createSignal({
          id: `brief-change-${topBottleneck.id}`,
          category: "whatChanged",
          score: topBottleneck.severity,
          title: `${topBottleneck.title} worsened versus the prior window`,
          summary: `${topBottleneck.summary} The current window is ${deltaMetric} units above the prior equivalent period on its primary change metric.`,
          why: [
            ...topBottleneck.whyFlagged.slice(0, 2),
            `${deltaMetric} change versus the prior window.`,
          ],
          metricChips: [
            { label: "Severity", value: `${topBottleneck.severity}` },
            { label: "Delta", value: `+${deltaMetric}` },
          ],
          linkedInsightIds: [topBottleneck.id],
          evidence: topBottleneck.evidence,
          owners: bottleneckOwners,
        }),
      );
    }
  }

  if (topTopic) {
    const topicShare = safePercent(topTopic.currentCount, Math.max(dataset.current.length, 1));
    const topicOwners = topTopic.people.map((person) => getPersonDisplay(person).name);

    companyHealthCandidates.push(
      createSignal({
        id: `brief-health-${topTopic.id}`,
        category: "companyHealth",
        score: 30 + topTopic.risingScore * 4 + topicShare * 0.5,
        title: `${topTopic.label} is absorbing disproportionate attention`,
        summary: `${topTopic.label} accounts for ${round(
          topicShare,
        )}% of current-window emails and is drawing repeated participation from key operators.`,
        why: [
          `${topTopic.currentCount} current-window emails map to this topic.`,
          `${topTopic.people.length} highly involved people are driving the topic.`,
          `${topTopic.associatedGroups.length} inferred groups are touching the issue.`,
        ],
        metricChips: [
          { label: "Topic Share", value: `${round(topicShare)}%` },
          { label: "Rising Score", value: `${topTopic.risingScore}` },
          { label: "Groups", value: `${topTopic.associatedGroups.length}` },
        ],
        linkedInsightIds: [topTopic.id],
        evidence: topTopic.evidence,
        owners: topicOwners,
      }),
    );

    if (topTopic.delta > 0) {
      whatChangedCandidates.push(
        createSignal({
          id: `brief-change-${topTopic.id}`,
          category: "whatChanged",
          score: 35 + topTopic.risingScore * 5,
          title: `${topTopic.label} rose unusually fast`,
          summary: `${topTopic.label} is up ${topTopic.delta} emails versus the prior window, making it one of the fastest-moving issues in the company.`,
          why: [
            `${topTopic.currentCount} current-window emails versus ${topTopic.priorCount} in the prior window.`,
            `${topTopic.people.length} highly involved people are driving the change.`,
          ],
          metricChips: [
            { label: "Delta", value: `+${topTopic.delta}` },
            { label: "Current", value: `${topTopic.currentCount}` },
            { label: "Prior", value: `${topTopic.priorCount}` },
          ],
          linkedInsightIds: [topTopic.id],
          evidence: topTopic.evidence,
          owners: topicOwners,
        }),
      );
    }
  }

  if (Math.abs(crossGroupDelta) >= 5 || currentCrossGroupRate < 60) {
    const bridgeOwners = pickBridgePeople(topPeople);

    companyHealthCandidates.push(
      createSignal({
        id: "brief-health-cross-group",
        category: "companyHealth",
        score: 40 + Math.abs(crossGroupDelta),
        title:
          crossGroupDelta >= 0
            ? "Cross-functional coordination is improving"
            : "Cross-functional coordination is weakening",
        summary:
          crossGroupDelta >= 0
            ? `Cross-group communication rose to ${round(
                currentCrossGroupRate,
              )}% of current-window emails, suggesting more functions are coordinating on the same issues.`
            : `Cross-group communication fell to ${round(
                currentCrossGroupRate,
              )}% of current-window emails, raising the risk that teams are solving issues in narrower silos.`,
        why: [
          `${round(currentCrossGroupRate)}% current cross-group rate versus ${round(
            priorCrossGroupRate,
          )}% previously.`,
          "Cross-group communication is a proxy for whether issues are being coordinated across functions.",
        ],
        metricChips: [
          { label: "Current", value: `${round(currentCrossGroupRate)}%` },
          { label: "Prior", value: `${round(priorCrossGroupRate)}%` },
          { label: "Delta", value: `${crossGroupDelta >= 0 ? "+" : ""}${crossGroupDelta} pts` },
        ],
        linkedInsightIds: bridgeOwners.length > 0 ? topPeople.slice(0, 2).map((entry) => entry.id) : [],
        evidence: topPeople.flatMap((entry) => entry.evidence).slice(0, 3),
        owners: bridgeOwners,
      }),
    );

    whatChangedCandidates.push(
      createSignal({
        id: "brief-change-cross-group",
        category: "whatChanged",
        score: 35 + Math.abs(crossGroupDelta) * 4,
        title:
          crossGroupDelta >= 0
            ? "Cross-group traffic spread wider than the prior window"
            : "Cross-group traffic narrowed versus the prior window",
        summary:
          crossGroupDelta >= 0
            ? `The current window shows ${crossGroupDelta} percentage points more cross-functional traffic than the prior period.`
            : `The current window shows ${Math.abs(
                crossGroupDelta,
              )} percentage points less cross-functional traffic than the prior period.`,
        why: [
          `${round(currentCrossGroupRate)}% current rate versus ${round(
            priorCrossGroupRate,
          )}% previously.`,
          crossGroupDelta >= 0
            ? "More functions are appearing on the same communication paths."
            : "Fewer functions are showing up on the same communication paths.",
        ],
        metricChips: [
          { label: "Delta", value: `${crossGroupDelta >= 0 ? "+" : ""}${crossGroupDelta} pts` },
        ],
        linkedInsightIds: topPeople.slice(0, 2).map((entry) => entry.id),
        evidence: topPeople.flatMap((entry) => entry.evidence).slice(0, 3),
        owners: bridgeOwners,
      }),
    );
  }

  if (urgentDelta > 0) {
    const urgentBottleneck = topBottlenecks.find((entry) => entry.id === "bottleneck:urgency-spike");

    whatChangedCandidates.push(
      createSignal({
        id: "brief-change-urgency",
        category: "whatChanged",
        score: 45 + urgentDelta * 7,
        title: "Urgent escalation volume changed materially",
        summary: `${urgentDelta} more urgency-coded emails appeared in the current window than in the prior period, signaling higher coordination strain.`,
        why: [
          `${countUrgentEmails(dataset.current)} urgent emails in the current window versus ${countUrgentEmails(dataset.prior)} previously.`,
          "Urgent traffic often appears when decisions are backing up or ownership is unclear.",
        ],
        metricChips: [
          { label: "Urgent Delta", value: `+${urgentDelta}` },
          { label: "Current", value: `${countUrgentEmails(dataset.current)}` },
        ],
        linkedInsightIds: urgentBottleneck ? [urgentBottleneck.id] : topBottlenecks.slice(0, 1).map((entry) => entry.id),
        evidence: urgentBottleneck?.evidence ?? topBottlenecks.flatMap((entry) => entry.evidence).slice(0, 3),
        owners:
          urgentBottleneck?.impactedPeople.map((person) => getPersonDisplay(person).name) ??
          topPeople.slice(0, 2).map((entry) => getPersonDisplay(entry.person, entry.groupHint).name),
      }),
    );
  }

  const companyHealth = companyHealthCandidates
    .sort((left, right) => right.score - left.score)
    .slice(0, 5)
    .map(({ category: _category, score: _score, owners: _owners, evidence: _evidence, ...bullet }) => bullet);
  const whatChanged = whatChangedCandidates
    .sort((left, right) => right.score - left.score)
    .slice(0, 5)
    .map(({ category: _category, score: _score, owners: _owners, evidence: _evidence, ...bullet }) => bullet);
  const recommendationCandidates = [...companyHealthCandidates, ...whatChangedCandidates]
    .sort((left, right) => right.score - left.score)
    .slice(0, 8);

  return {
    meta: {
      window: dataset.bounds.window,
      asOf: dataset.bounds.asOf,
      generatedAt: new Date().toISOString(),
      dataSource: dataset.meta.source === "mock" ? "mock" : "live",
    },
    companyHealth,
    whatChanged,
    recommendationCandidates,
    topPeople,
    topTopics,
    topBottlenecks,
  };
}
