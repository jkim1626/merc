import { aggregatePeopleActivity } from "@/lib/analytics/aggregations";
import { clamp, round, safePercent, topGroups, topParticipants } from "@/lib/analytics/common";
import { selectEvidence } from "@/lib/analytics/evidence";
import { computePeopleInsights } from "@/lib/analytics/people";
import { getWindowEmailDataset } from "@/lib/data/emails";
import type {
  BottleneckInsight,
  BottleneckSnapshot,
  NormalizedEmail,
  BottlenecksResponse,
} from "@/lib/backend-types";
import { buildInsightId } from "@/lib/utils/ids";

function approvalEmails(emails: NormalizedEmail[]): NormalizedEmail[] {
  return emails.filter((email) =>
    /approval|approve|approved|contract|sign off|review/i.test(
      `${email.subject} ${email.body}`,
    ),
  );
}

function urgentEmails(emails: NormalizedEmail[]): NormalizedEmail[] {
  return emails.filter((email) => email.urgencyScore > 0);
}

function slowChainEmails(emails: NormalizedEmail[]): NormalizedEmail[] {
  return emails.filter((email) => email.replyDepth >= 2);
}

function chokepointEmails(emails: NormalizedEmail[]): NormalizedEmail[] {
  return emails.filter((email) => {
    const stakeholderGroups = email.groupHints.filter((group) =>
      ["executive", "legal", "finance"].includes(group),
    );

    return new Set(stakeholderGroups).size >= 2;
  });
}

export function computeBottleneckInsights(params: {
  current: Awaited<ReturnType<typeof getWindowEmailDataset>>["current"];
  prior: Awaited<ReturnType<typeof getWindowEmailDataset>>["prior"];
  limit?: number;
}): BottleneckInsight[] {
  const people = computePeopleInsights({
    current: params.current,
    prior: params.prior,
    limit: 10,
  });
  const currentStats = aggregatePeopleActivity(params.current);
  const priorStats = aggregatePeopleActivity(params.prior);
  const results: BottleneckInsight[] = [];
  const busiest = people[0];

  if (busiest) {
    const involvementShare = safePercent(busiest.emailCount, params.current.length);
    const currentPersonStats = currentStats.get(busiest.person);
    const priorPersonCount = priorStats.get(busiest.person)?.emailCount ?? 0;

    if (involvementShare >= 25) {
      results.push({
        id: buildInsightId("bottleneck", `overload-${busiest.person}`),
        kind: "overload",
        title: `${busiest.person} is carrying a high share of message flow`,
        severity: round(clamp(50 + involvementShare, 0, 100)),
        summary: `${busiest.person} appears in ${busiest.emailCount} of ${params.current.length} emails this window.`,
        impactedPeople: [busiest.person],
        impactedGroups: busiest.groupHint ? [busiest.groupHint] : [],
        evidence: selectEvidence(
          params.current.filter((email) => email.participants.includes(busiest.person)),
          {
            reason: `Evidence for overload around ${busiest.person}.`,
            people: [busiest.person],
            groups: busiest.groupHint ? [busiest.groupHint] : [],
            limit: 3,
          },
        ),
        metrics: {
          currentEmailCount: busiest.emailCount,
          priorEmailCount: priorPersonCount,
          involvementShare: round(involvementShare),
          urgentCount: currentPersonStats?.urgentCount ?? 0,
          uniqueCorrespondents: busiest.metrics.uniqueCorrespondents,
        },
        whyFlagged: [
          `${busiest.person} appears in ${round(involvementShare)}% of current-window emails.`,
          `${busiest.metrics.uniqueCorrespondents} distinct correspondents depend on this node.`,
          `Current load is ${busiest.emailCount - priorPersonCount} emails above the prior window.`,
        ],
      });
    }
  }

  const currentApproval = approvalEmails(params.current);
  const priorApproval = approvalEmails(params.prior);

  if (currentApproval.length >= 2) {
    results.push({
      id: buildInsightId("bottleneck", "approval-chain"),
      kind: "approval_chain",
      title: "Approval-heavy communication chain is forming",
      severity: round(clamp(45 + currentApproval.length * 10, 0, 100)),
      summary: `${currentApproval.length} emails reference approvals, reviews, or sign-off paths.`,
      impactedPeople: topParticipants(currentApproval),
      impactedGroups: topGroups(currentApproval),
      evidence: selectEvidence(currentApproval, {
        reason: "Evidence for approval-heavy coordination.",
        subjectTerms: ["approval", "approve", "review", "sign off"],
        groups: ["finance", "legal", "executive"],
      }),
      metrics: {
        currentApprovalCount: currentApproval.length,
        priorApprovalCount: priorApproval.length,
        deltaVsPrior: currentApproval.length - priorApproval.length,
      },
      whyFlagged: [
        `${currentApproval.length} approval-related emails appeared in the current window.`,
        `${currentApproval.length - priorApproval.length} more than the prior window referenced approvals or contract reviews.`,
      ],
    });
  }

  const currentUrgent = urgentEmails(params.current);
  const priorUrgent = urgentEmails(params.prior);

  if (currentUrgent.length >= 2) {
    results.push({
      id: buildInsightId("bottleneck", "urgency-spike"),
      kind: "escalation",
      title: "Urgent or escalated communication is rising",
      severity: round(clamp(45 + currentUrgent.length * 9, 0, 100)),
      summary: `${currentUrgent.length} emails carry urgency or escalation language in the active window.`,
      impactedPeople: topParticipants(currentUrgent),
      impactedGroups: topGroups(currentUrgent),
      evidence: selectEvidence(currentUrgent, {
        reason: "Evidence for urgent or escalated coordination.",
        subjectTerms: ["urgent", "asap", "escalate", "today"],
      }),
      metrics: {
        currentUrgentCount: currentUrgent.length,
        priorUrgentCount: priorUrgent.length,
        deltaVsPrior: currentUrgent.length - priorUrgent.length,
      },
      whyFlagged: [
        `${currentUrgent.length} current-window emails contain urgency markers.`,
        `${currentUrgent.length - priorUrgent.length} more urgent emails than the prior window.`,
      ],
    });
  }

  const currentSlowChains = slowChainEmails(params.current);

  if (currentSlowChains.length >= 2) {
    results.push({
      id: buildInsightId("bottleneck", "slow-reply-chain"),
      kind: "approval_chain",
      title: "Reply depth suggests slow decision chains",
      severity: round(clamp(40 + currentSlowChains.length * 8, 0, 100)),
      summary: `${currentSlowChains.length} emails show repeated forwards or replies, indicating longer coordination loops.`,
      impactedPeople: topParticipants(currentSlowChains),
      impactedGroups: topGroups(currentSlowChains),
      evidence: selectEvidence(currentSlowChains, {
        reason: "Evidence for slow or layered coordination chains.",
      }),
      metrics: {
        slowChainCount: currentSlowChains.length,
        averageReplyDepth: round(
          currentSlowChains.reduce((sum, email) => sum + email.replyDepth, 0) /
            currentSlowChains.length,
        ),
      },
      whyFlagged: [
        `${currentSlowChains.length} emails have reply depth of at least two.`,
        "Repeated forwarding and reply patterns often indicate slower decision movement.",
      ],
    });
  }

  const currentChokepoints = chokepointEmails(params.current);
  const priorChokepoints = chokepointEmails(params.prior);

  if (currentChokepoints.length >= 2) {
    results.push({
      id: buildInsightId("bottleneck", "executive-legal-finance-chokepoint"),
      kind: "chokepoint",
      title: "Executive, legal, and finance paths are converging",
      severity: round(clamp(45 + currentChokepoints.length * 10, 0, 100)),
      summary: `${currentChokepoints.length} emails span executive, legal, and finance stakeholders in the same coordination path.`,
      impactedPeople: topParticipants(currentChokepoints),
      impactedGroups: ["executive", "legal", "finance"],
      evidence: selectEvidence(currentChokepoints, {
        reason: "Evidence for a multi-stakeholder chokepoint.",
        groups: ["executive", "legal", "finance"],
      }),
      metrics: {
        currentChokepointCount: currentChokepoints.length,
        priorChokepointCount: priorChokepoints.length,
        deltaVsPrior: currentChokepoints.length - priorChokepoints.length,
      },
      whyFlagged: [
        `${currentChokepoints.length} emails involve at least two of executive, legal, or finance.`,
        "Crossing multiple approval-heavy functions raises coordination risk for executive decisions.",
      ],
    });
  }

  return results
    .sort((left, right) => right.severity - left.severity)
    .slice(0, params.limit ?? 20);
}

export function toBottleneckSnapshots(
  bottlenecks: BottleneckInsight[],
  limit = 3,
): BottleneckSnapshot[] {
  return bottlenecks.slice(0, limit);
}

export async function buildBottlenecksResponse(params: {
  window?: string | null;
  asOf?: string | null;
  limit?: number;
}): Promise<BottlenecksResponse> {
  const dataset = await getWindowEmailDataset(params);

  return {
    meta: dataset.meta,
    bottlenecks: computeBottleneckInsights({
      current: dataset.current,
      prior: dataset.prior,
      limit: params.limit,
    }),
  };
}
