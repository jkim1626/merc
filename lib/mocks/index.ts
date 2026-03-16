import type {
  BriefResponse,
  BottlenecksResponse,
  InsightDetailResponse,
  OverviewResponse,
  PeopleResponse,
  TopicEntry,
  TopicsResponse
} from "@/lib/types";
import type { DashboardQuery } from "@/lib/window";

const DEFAULT_AS_OF = "2001-06-18";
const GENERATED_AT = "2001-06-18T08:00:00.000Z";

function buildMeta(query: DashboardQuery) {
  return {
    window: query.window,
    asOf: query.asOf ?? DEFAULT_AS_OF,
    generatedAt: GENERATED_AT,
    dataSource: "mock" as const
  };
}

const topicEntries: TopicEntry[] = [
  {
    id: "topic-california-exposure",
    name: "California power exposure",
    summary: "Trading and executive traffic around California price volatility is accelerating faster than the rest of the company.",
    volume: 142,
    delta: "+38%",
    direction: "up",
    people: ["Jeff Skilling", "Louise Kitchen", "Greg Whalley"],
    groups: ["Wholesale", "Trading"],
    evidenceEmailIds: ["email-101", "email-102"],
    insightId: "topic-california-exposure-rising"
  },
  {
    id: "topic-liquidity-planning",
    name: "Liquidity planning",
    summary: "Finance and treasury threads are clustering around near-term liquidity decisions and external messaging.",
    volume: 96,
    delta: "+24%",
    direction: "up",
    people: ["Andrew Fastow", "Ben Glisan", "Rick Buy"],
    groups: ["Finance", "Treasury"],
    evidenceEmailIds: ["email-103", "email-104"],
    insightId: "people-fastow-concentration-risk"
  },
  {
    id: "topic-plant-outages",
    name: "Plant outage coordination",
    summary: "Operational planning is active but still routed through a small set of bridge operators.",
    volume: 71,
    delta: "+12%",
    direction: "up",
    people: ["Louise Kitchen", "Greg Whalley"],
    groups: ["Operations", "Trading"],
    evidenceEmailIds: ["email-105"],
    insightId: "bottleneck-legal-review-chain"
  }
];

export function getMockBrief(query: DashboardQuery): BriefResponse {
  return {
    meta: buildMeta(query),
    companyHealth: [
      {
        id: "brief-health-decision-concentration",
        title: "Decision-making is concentrating around a narrow executive-finance core",
        summary: "A small set of leaders now carries a disproportionate share of high-stakes coordination, increasing dependency risk if any one thread slows.",
        severity: "high",
        why: [
          "Jeff Skilling and Andrew Fastow appear across the highest-signal decision threads this week.",
          "Finance and executive traffic are converging instead of resolving inside business units."
        ],
        metricChips: [
          { label: "Decision share", value: "21%" },
          { label: "Finance thread share", value: "43%" }
        ],
        linkedInsightIds: ["people-fastow-concentration-risk", "person-skilling-bridge-load"],
        primaryEvidenceEmailIds: ["email-103", "email-107"]
      },
      {
        id: "brief-health-coordination-strain",
        title: "Coordination strain is increasing in legal-finance review loops",
        summary: "Approval-heavy threads are taking materially longer to close, which raises the risk that external responses and internal decisions arrive late.",
        severity: "high",
        why: [
          "The slowest review chains are more than twice the normal length.",
          "The same approvers repeat across unrelated high-priority threads."
        ],
        metricChips: [
          { label: "Median lag", value: "11.4 hrs" },
          { label: "Longest chain", value: "17 emails" }
        ],
        linkedInsightIds: ["bottleneck-legal-review-chain"],
        primaryEvidenceEmailIds: ["email-105", "email-106"]
      },
      {
        id: "brief-health-topic-dominance",
        title: "California exposure is absorbing outsized leadership attention",
        summary: "One operating topic is now dominating cross-functional and executive traffic, crowding out normal distribution of focus.",
        severity: "critical",
        why: [
          "California-related traffic is growing faster than overall company email volume.",
          "Executive participation is unusually high for a single operating theme."
        ],
        metricChips: [
          { label: "Topic growth", value: "+38%" },
          { label: "Weekly volume", value: "142 emails" }
        ],
        linkedInsightIds: ["topic-california-exposure-rising"],
        primaryEvidenceEmailIds: ["email-101", "email-102"]
      }
    ],
    whatChanged: [
      {
        id: "brief-change-california-surge",
        title: "California exposure accelerated faster than the rest of the company",
        summary: "Compared with the prior window, this topic is rising sharply enough to become the most likely driver of tomorrow morning’s executive attention.",
        severity: "critical",
        why: [
          "Topic growth is outpacing overall traffic growth by roughly 20 points.",
          "Discussion has spread from trading desks into executive decision traffic."
        ],
        metricChips: [
          { label: "Growth vs prior", value: "+38%" },
          { label: "Groups involved", value: "3+" }
        ],
        linkedInsightIds: ["topic-california-exposure-rising"],
        primaryEvidenceEmailIds: ["email-101", "email-102"]
      },
      {
        id: "brief-change-fastow-centrality",
        title: "Andrew Fastow became a more central coordination node",
        summary: "Finance decisions that previously could resolve within function are now queuing through one leader, increasing both speed risk and concentration risk.",
        severity: "high",
        why: [
          "Fastow now appears in a larger share of finance-related decision chains.",
          "Executive requests are beginning to stack behind the same finance path."
        ],
        metricChips: [
          { label: "Bridge score", value: "8.9 / 10" },
          { label: "Open escalations", value: "7" }
        ],
        linkedInsightIds: ["people-fastow-concentration-risk"],
        primaryEvidenceEmailIds: ["email-103", "email-104"]
      },
      {
        id: "brief-change-legal-friction",
        title: "Legal review has worsened as a cross-functional bottleneck",
        summary: "Approval friction is not just persisting. It is now affecting more executive-facing and finance-linked threads than in the prior window.",
        severity: "high",
        why: [
          "Repeated review loops are appearing in multiple unrelated threads.",
          "Executive follow-ups are now part of the same delayed chains."
        ],
        metricChips: [
          { label: "Affected groups", value: "3" },
          { label: "Chain length", value: "2.1x baseline" }
        ],
        linkedInsightIds: ["bottleneck-legal-review-chain"],
        primaryEvidenceEmailIds: ["email-105", "email-106"]
      }
    ],
    recommendedActions: [
      {
        id: "brief-action-clarify-california-owner",
        title: "Assign one executive owner for California exposure decisions this week",
        summary: "Consolidate pricing, risk posture, and outward messaging into a single decision path so the issue does not keep pulling multiple leaders into the same thread.",
        severity: "critical",
        whyNow: [
          "California exposure is the fastest-rising theme and is already consuming leadership bandwidth.",
          "The issue is spreading across trading and executive traffic instead of staying contained."
        ],
        owners: ["Jeff Skilling", "Louise Kitchen"],
        timeHorizon: "short",
        projectedLatency: "1-2 days to reduce duplicate routing",
        escalationPath: ["Trading", "Executive"],
        linkedInsightIds: ["topic-california-exposure-rising", "person-skilling-bridge-load"],
        primaryEvidenceEmailIds: ["email-101", "email-102"]
      },
      {
        id: "brief-action-decompress-finance-hub",
        title: "Decompress the finance decision path around Andrew Fastow",
        summary: "Delegate or pre-clear recurring liquidity and treasury questions so finance coordination does not continue queueing behind a single inbox.",
        severity: "high",
        whyNow: [
          "Finance traffic is showing both centrality risk and overload risk.",
          "Executive requests are already stacking behind the same coordination node."
        ],
        owners: ["Andrew Fastow", "Ben Glisan"],
        timeHorizon: "short",
        projectedLatency: "2-3 days to reduce finance queueing",
        escalationPath: ["Treasury", "Finance", "Executive"],
        linkedInsightIds: ["people-fastow-concentration-risk"],
        primaryEvidenceEmailIds: ["email-103", "email-104"]
      },
      {
        id: "brief-action-tighten-review-loop",
        title: "Create a fast-track path for legal-finance external review",
        summary: "Separate routine language edits from genuinely escalated approvals so high-priority responses do not keep looping through the same legal-finance chain.",
        severity: "high",
        whyNow: [
          "Legal review chains are already well above baseline length.",
          "The same approvers are becoming a system-wide bottleneck rather than a local control."
        ],
        owners: ["Mark Taylor", "Andrew Fastow"],
        timeHorizon: "medium",
        projectedLatency: "3-5 days to shorten approval loops",
        escalationPath: ["Legal", "Finance", "Executive"],
        linkedInsightIds: ["bottleneck-legal-review-chain", "people-fastow-concentration-risk"],
        primaryEvidenceEmailIds: ["email-105", "email-106"]
      }
    ]
  };
}

export function getMockOverview(query: DashboardQuery): OverviewResponse {
  return {
    meta: buildMeta(query),
    kpis: [
      {
        key: "email_volume",
        label: "Email volume",
        value: "4,842",
        delta: "+18% vs prior window",
        direction: "up",
        description: "Traffic accelerated most across trading, finance, and legal coordination threads."
      },
      {
        key: "delta_vs_prior",
        label: "Decision velocity",
        value: "-9%",
        delta: "Reply chains are lengthening",
        direction: "down",
        description: "More messages are needed to close decisions than in the previous seven-day window."
      },
      {
        key: "cross_group_rate",
        label: "Cross-group rate",
        value: "37%",
        delta: "+6 pts",
        direction: "up",
        description: "Cross-functional traffic is rising, especially between Trading, Finance, and Legal."
      },
      {
        key: "attention_count",
        label: "Executive attention",
        value: "6",
        delta: "3 high-severity",
        direction: "up",
        description: "Six threads meet the current alert threshold for concentrated decision-making or friction."
      }
    ],
    volumeTrend: [
      { date: "2001-06-11", volume: 594, priorVolume: 520, crossGroupRate: 29, attentionCount: 2 },
      { date: "2001-06-12", volume: 631, priorVolume: 541, crossGroupRate: 31, attentionCount: 2 },
      { date: "2001-06-13", volume: 676, priorVolume: 552, crossGroupRate: 33, attentionCount: 3 },
      { date: "2001-06-14", volume: 722, priorVolume: 568, crossGroupRate: 35, attentionCount: 4 },
      { date: "2001-06-15", volume: 748, priorVolume: 577, crossGroupRate: 37, attentionCount: 4 },
      { date: "2001-06-16", volume: 704, priorVolume: 549, crossGroupRate: 39, attentionCount: 5 },
      { date: "2001-06-17", volume: 767, priorVolume: 561, crossGroupRate: 41, attentionCount: 6 }
    ],
    alerts: [
      {
        id: "topic-california-exposure-rising",
        type: "topic",
        title: "California exposure is becoming the dominant operating thread",
        summary: "Message volume around California pricing, risk posture, and external positioning rose 38% week over week.",
        whyFlagged: [
          "Topic growth is outpacing overall email growth by 20 points.",
          "Decision traffic is concentrated among trading leadership and the executive office."
        ],
        severity: "critical",
        score: 92,
        metrics: [
          { label: "Weekly volume", value: "142 emails" },
          { label: "Growth", value: "+38%", direction: "up" },
          { label: "Exec involvement", value: "High" }
        ],
        involvedPeople: ["Jeff Skilling", "Louise Kitchen", "Greg Whalley"],
        involvedGroups: ["Trading", "Wholesale"],
        evidenceEmailIds: ["email-101", "email-102"]
      },
      {
        id: "people-fastow-concentration-risk",
        type: "people",
        title: "Finance coordination is overly dependent on Andrew Fastow",
        summary: "Treasury and liquidity-planning threads route disproportionately through one finance hub, creating concentration risk.",
        whyFlagged: [
          "Fastow appears in 43% of finance-related decision chains this week.",
          "Cross-group requests stall when finance follow-ups are delayed."
        ],
        severity: "high",
        score: 84,
        metrics: [
          { label: "Finance thread share", value: "43%" },
          { label: "Bridge score", value: "8.9 / 10" },
          { label: "Overload risk", value: "Elevated" }
        ],
        involvedPeople: ["Andrew Fastow", "Ben Glisan", "Rick Buy"],
        involvedGroups: ["Finance", "Treasury", "Executive"],
        evidenceEmailIds: ["email-103", "email-104"]
      },
      {
        id: "bottleneck-legal-review-chain",
        type: "bottleneck",
        title: "Legal review is slowing high-stakes external responses",
        summary: "Multiple approval chains involving Legal and Finance have extended beyond the team norm, delaying outbound decisions.",
        whyFlagged: [
          "The slowest chains are 2.1x longer than baseline.",
          "The same legal approvers appear across unrelated escalation threads."
        ],
        severity: "high",
        score: 79,
        metrics: [
          { label: "Longest chain", value: "17 emails" },
          { label: "Median lag", value: "11.4 hrs" },
          { label: "Affected groups", value: "3" }
        ],
        involvedPeople: ["Mark Taylor", "Andrew Fastow", "Jeff Skilling"],
        involvedGroups: ["Legal", "Finance", "Executive"],
        evidenceEmailIds: ["email-105", "email-106"]
      }
    ],
    risingTopics: topicEntries.map((topic) => ({
      id: topic.id,
      name: topic.name,
      volume: topic.volume,
      delta: topic.delta,
      direction: topic.direction,
      associatedPeople: topic.people,
      insightId: topic.insightId
    })),
    topPeople: [
      {
        id: "person-jeff-skilling",
        name: "Jeff Skilling",
        title: "President & COO",
        group: "Executive",
        messageVolume: 164,
        delta: "+21%",
        concentrationRisk: "High decision concentration",
        insightId: "person-skilling-bridge-load"
      },
      {
        id: "person-andrew-fastow",
        name: "Andrew Fastow",
        title: "CFO",
        group: "Finance",
        messageVolume: 151,
        delta: "+19%",
        concentrationRisk: "Finance coordination bottleneck",
        insightId: "people-fastow-concentration-risk"
      },
      {
        id: "person-louise-kitchen",
        name: "Louise Kitchen",
        title: "Online Trading",
        group: "Trading",
        messageVolume: 129,
        delta: "+16%",
        concentrationRisk: "Key bridge across desks",
        insightId: "person-kitchen-cross-group-bridge"
      }
    ]
  };
}

export function getMockPeople(query: DashboardQuery): PeopleResponse {
  return {
    meta: buildMeta(query),
    mostCentral: [
      {
        id: "person-jeff-skilling",
        name: "Jeff Skilling",
        title: "President & COO",
        group: "Executive",
        centralityScore: 9.6,
        bridgeScore: 8.1,
        overloadScore: 7.8,
        communicationShare: 21,
        rationale: "Most executive decisions and major trading escalations still route through Skilling.",
        metrics: [
          { label: "Decision share", value: "21%" },
          { label: "Cross-group reach", value: "14 groups" }
        ],
        insightId: "person-skilling-bridge-load"
      },
      {
        id: "person-andrew-fastow",
        name: "Andrew Fastow",
        title: "CFO",
        group: "Finance",
        centralityScore: 9.1,
        bridgeScore: 8.9,
        overloadScore: 9.4,
        communicationShare: 18,
        rationale: "Fastow is still embedded in the majority of high-stakes finance coordination paths.",
        metrics: [
          { label: "Finance thread share", value: "43%" },
          { label: "Exec escalations", value: "7" }
        ],
        insightId: "people-fastow-concentration-risk"
      },
      {
        id: "person-louise-kitchen",
        name: "Louise Kitchen",
        title: "Online Trading",
        group: "Trading",
        centralityScore: 8.4,
        bridgeScore: 9.3,
        overloadScore: 6.2,
        communicationShare: 16,
        rationale: "Kitchen anchors critical coordination between trading desks and operating response teams.",
        metrics: [
          { label: "Bridge score", value: "9.3 / 10" },
          { label: "Desk touchpoints", value: "11" }
        ],
        insightId: "person-kitchen-cross-group-bridge"
      }
    ],
    bridgePeople: [
      {
        id: "person-louise-kitchen",
        name: "Louise Kitchen",
        title: "Online Trading",
        group: "Trading",
        centralityScore: 8.4,
        bridgeScore: 9.3,
        overloadScore: 6.2,
        communicationShare: 16,
        rationale: "Kitchen consistently links trading desks with operations and executive follow-up.",
        metrics: [
          { label: "Bridge score", value: "9.3 / 10" },
          { label: "Linked groups", value: "11" }
        ],
        insightId: "person-kitchen-cross-group-bridge"
      },
      {
        id: "person-jeff-skilling",
        name: "Jeff Skilling",
        title: "President & COO",
        group: "Executive",
        centralityScore: 9.6,
        bridgeScore: 8.1,
        overloadScore: 7.8,
        communicationShare: 21,
        rationale: "The executive office is increasingly functioning as the bridge of last resort across teams.",
        metrics: [
          { label: "Cross-group reach", value: "14 groups" },
          { label: "Escalation share", value: "21%" }
        ],
        insightId: "person-skilling-bridge-load"
      }
    ],
    overloadedPeople: [
      {
        id: "person-andrew-fastow",
        name: "Andrew Fastow",
        title: "CFO",
        group: "Finance",
        centralityScore: 9.1,
        bridgeScore: 8.9,
        overloadScore: 9.4,
        communicationShare: 18,
        rationale: "Fastow is a single point of dependency for liquidity, structure, and external review chains.",
        metrics: [
          { label: "Overload score", value: "9.4 / 10" },
          { label: "Finance thread share", value: "43%" }
        ],
        insightId: "people-fastow-concentration-risk"
      },
      {
        id: "person-jeff-skilling",
        name: "Jeff Skilling",
        title: "President & COO",
        group: "Executive",
        centralityScore: 9.6,
        bridgeScore: 8.1,
        overloadScore: 7.8,
        communicationShare: 21,
        rationale: "Skilling is absorbing ambiguity that would normally be resolved lower in the organization.",
        metrics: [
          { label: "Traffic share", value: "21%" },
          { label: "Groups linked", value: "14" }
        ],
        insightId: "person-skilling-bridge-load"
      }
    ],
    topPairs: [
      {
        id: "pair-skilling-fastow",
        people: ["Jeff Skilling", "Andrew Fastow"],
        volume: 47,
        concentration: 32,
        summary: "A large share of executive-finance coordination is concentrated in this pair.",
        insightId: "people-fastow-concentration-risk"
      },
      {
        id: "pair-kitchen-whalley",
        people: ["Louise Kitchen", "Greg Whalley"],
        volume: 34,
        concentration: 24,
        summary: "Trading and operations handoffs repeatedly condense into this pair before spreading outward.",
        insightId: "person-kitchen-cross-group-bridge"
      }
    ]
  };
}

export function getMockTopics(query: DashboardQuery): TopicsResponse {
  return {
    meta: buildMeta(query),
    topThemes: topicEntries,
    risingThemes: topicEntries,
    trendSeries: [
      {
        topicId: "topic-california-exposure",
        topicName: "California power exposure",
        points: [
          { date: "2001-06-11", volume: 12 },
          { date: "2001-06-12", volume: 15 },
          { date: "2001-06-13", volume: 18 },
          { date: "2001-06-14", volume: 19 },
          { date: "2001-06-15", volume: 23 },
          { date: "2001-06-16", volume: 27 },
          { date: "2001-06-17", volume: 28 }
        ]
      },
      {
        topicId: "topic-liquidity-planning",
        topicName: "Liquidity planning",
        points: [
          { date: "2001-06-11", volume: 9 },
          { date: "2001-06-12", volume: 10 },
          { date: "2001-06-13", volume: 12 },
          { date: "2001-06-14", volume: 13 },
          { date: "2001-06-15", volume: 15 },
          { date: "2001-06-16", volume: 17 },
          { date: "2001-06-17", volume: 20 }
        ]
      },
      {
        topicId: "topic-plant-outages",
        topicName: "Plant outage coordination",
        points: [
          { date: "2001-06-11", volume: 6 },
          { date: "2001-06-12", volume: 7 },
          { date: "2001-06-13", volume: 8 },
          { date: "2001-06-14", volume: 9 },
          { date: "2001-06-15", volume: 12 },
          { date: "2001-06-16", volume: 14 },
          { date: "2001-06-17", volume: 15 }
        ]
      }
    ]
  };
}

export function getMockBottlenecks(query: DashboardQuery): BottlenecksResponse {
  return {
    meta: buildMeta(query),
    bottlenecks: [
      {
        id: "bottleneck-legal-review-chain",
        title: "Legal review chains are delaying external responses",
        type: "legal_finance",
        severity: "high",
        score: 79,
        summary: "Approval chains involving Legal and Finance are materially longer than the company norm this week.",
        whyFlagged: [
          "Median reply lag exceeds baseline by 4.2 hours.",
          "The same approvers repeat across multiple escalations."
        ],
        involvedPeople: ["Mark Taylor", "Andrew Fastow", "Jeff Skilling"],
        involvedGroups: ["Legal", "Finance", "Executive"],
        metrics: [
          { label: "Median lag", value: "11.4 hrs" },
          { label: "Affected chains", value: "8" }
        ],
        evidenceEmailIds: ["email-105", "email-106"],
        insightId: "bottleneck-legal-review-chain"
      }
    ]
  };
}

export function getMockInsightDetail(
  id: string,
  query: DashboardQuery
): InsightDetailResponse | null {
  const details: Record<string, InsightDetailResponse> = {
    "topic-california-exposure-rising": {
      meta: buildMeta(query),
      insight: {
        id: "topic-california-exposure-rising",
        type: "topic",
        title: "California exposure is becoming the dominant operating thread",
        summary: "The company is spending a growing share of executive and trading attention on California price volatility, risk posture, and outward messaging.",
        whyFlagged: [
          "Topic traffic is growing faster than overall email volume.",
          "Executive participation is significantly above average for this topic.",
          "Trading and wholesale teams are treating the issue as a cross-desk priority."
        ],
        severity: "critical",
        score: 92,
        metrics: [
          { label: "Weekly topic volume", value: "142 emails" },
          { label: "Growth vs prior", value: "+38%", direction: "up" },
          { label: "Exec involvement", value: "High" }
        ],
        involvedPeople: ["Jeff Skilling", "Louise Kitchen", "Greg Whalley"],
        involvedGroups: ["Trading", "Wholesale", "Executive"],
        timeline: [
          { at: "2001-06-13T09:20:00.000Z", label: "Volume acceleration", detail: "California threads move from desk-level updates to executive escalation." },
          { at: "2001-06-15T14:45:00.000Z", label: "Decision concentration", detail: "A small set of leaders begin handling a disproportionate share of the discussion." },
          { at: "2001-06-17T18:10:00.000Z", label: "Priority spike", detail: "Weekend activity suggests the issue will dominate the next operating cycle." }
        ],
        supportingEmails: [
          {
            id: "email-101",
            subject: "California market position for Monday morning",
            from: "louise.kitchen@enron.com",
            to: ["jeff.skilling@enron.com", "greg.whalley@enron.com"],
            cc: ["trading-west@enron.com"],
            sentAt: "2001-06-17T18:10:00.000Z",
            snippet: "We need a single posture for exposure, pricing language, and who is cleared to speak externally before the open.",
            reason: "Representative escalation showing executive attention and cross-desk coordination."
          },
          {
            id: "email-102",
            subject: "California pricing exposure summary",
            from: "greg.whalley@enron.com",
            to: ["jeff.skilling@enron.com"],
            cc: ["louise.kitchen@enron.com"],
            sentAt: "2001-06-15T14:45:00.000Z",
            snippet: "Traffic and mark-to-market questions are converging into one issue set, and it needs a single decision path.",
            reason: "Shows issue consolidation and concentrated routing."
          }
        ],
        relatedInsights: [
          {
            id: "person-skilling-bridge-load",
            title: "Jeff Skilling is carrying unusually high cross-group traffic",
            type: "people",
            severity: "high",
            summary: "The executive office is acting as a bridge rather than a final review layer."
          }
        ]
      }
    },
    "people-fastow-concentration-risk": {
      meta: buildMeta(query),
      insight: {
        id: "people-fastow-concentration-risk",
        type: "people",
        title: "Finance coordination is overly dependent on Andrew Fastow",
        summary: "Liquidity, structure review, and external coordination are increasingly routed through one finance leader, creating a single point of failure.",
        whyFlagged: [
          "Fastow appears in nearly half of finance-related decision chains.",
          "When finance follow-ups slow, cross-group chains stay open longer.",
          "Treasury and executive traffic are converging through the same inbox."
        ],
        severity: "high",
        score: 84,
        metrics: [
          { label: "Finance thread share", value: "43%" },
          { label: "Bridge score", value: "8.9 / 10" },
          { label: "Open escalations", value: "7" }
        ],
        involvedPeople: ["Andrew Fastow", "Ben Glisan", "Rick Buy"],
        involvedGroups: ["Finance", "Treasury", "Executive"],
        timeline: [
          { at: "2001-06-12T08:10:00.000Z", label: "Thread concentration rises", detail: "Most liquidity threads begin landing in one coordination path." },
          { at: "2001-06-16T16:30:00.000Z", label: "Escalation spillover", detail: "Executive requests start queuing behind the same finance decisions." }
        ],
        supportingEmails: [
          {
            id: "email-103",
            subject: "Liquidity update before external call",
            from: "ben.glisan@enron.com",
            to: ["andrew.fastow@enron.com"],
            cc: ["rick.buy@enron.com", "jeff.skilling@enron.com"],
            sentAt: "2001-06-16T16:30:00.000Z",
            snippet: "We need your read before we answer externally because all of the open questions are collapsing into this one thread.",
            reason: "Shows direct dependence on a single finance hub."
          },
          {
            id: "email-104",
            subject: "Outstanding treasury questions",
            from: "rick.buy@enron.com",
            to: ["andrew.fastow@enron.com"],
            cc: ["ben.glisan@enron.com"],
            sentAt: "2001-06-12T08:10:00.000Z",
            snippet: "The team is holding decisions until we can centralize the answers across treasury and finance.",
            reason: "Representative evidence of queueing around one decision-maker."
          }
        ],
        relatedInsights: [
          {
            id: "bottleneck-legal-review-chain",
            title: "Legal review is slowing high-stakes external responses",
            type: "bottleneck",
            severity: "high",
            summary: "Finance requests are part of the longest approval chains."
          }
        ]
      }
    },
    "bottleneck-legal-review-chain": {
      meta: buildMeta(query),
      insight: {
        id: "bottleneck-legal-review-chain",
        type: "bottleneck",
        title: "Legal review is slowing high-stakes external responses",
        summary: "Multiple chains that require legal and finance approval are extending far beyond the team baseline and delaying external messaging.",
        whyFlagged: [
          "Several active chains exceed the team norm by more than 2x.",
          "The same approvers are appearing in separate high-priority threads.",
          "Executive follow-ups are waiting on repeated legal review loops."
        ],
        severity: "high",
        score: 79,
        metrics: [
          { label: "Longest chain", value: "17 emails" },
          { label: "Median lag", value: "11.4 hrs" },
          { label: "Affected groups", value: "3" }
        ],
        involvedPeople: ["Mark Taylor", "Andrew Fastow", "Jeff Skilling"],
        involvedGroups: ["Legal", "Finance", "Executive"],
        timeline: [
          { at: "2001-06-14T10:05:00.000Z", label: "First escalation", detail: "Legal requests expand from review to repeated line edits." },
          { at: "2001-06-17T09:40:00.000Z", label: "Executive follow-up", detail: "Leadership asks for status as approval cycles continue." }
        ],
        supportingEmails: [
          {
            id: "email-105",
            subject: "Need final legal wording today",
            from: "jeff.skilling@enron.com",
            to: ["mark.taylor@enron.com"],
            cc: ["andrew.fastow@enron.com"],
            sentAt: "2001-06-17T09:40:00.000Z",
            snippet: "We are still not closed on language and the decision cannot move until the review loop is complete.",
            reason: "Shows executive escalation caused by repeated review cycles."
          },
          {
            id: "email-106",
            subject: "Revised response draft",
            from: "mark.taylor@enron.com",
            to: ["jeff.skilling@enron.com"],
            cc: ["andrew.fastow@enron.com"],
            sentAt: "2001-06-14T10:05:00.000Z",
            snippet: "We need one more pass with finance before the wording is clear enough for release.",
            reason: "Representative evidence of cross-functional approval drag."
          }
        ],
        relatedInsights: [
          {
            id: "people-fastow-concentration-risk",
            title: "Finance coordination is overly dependent on Andrew Fastow",
            type: "people",
            severity: "high",
            summary: "The same finance hub appears in these long chains."
          }
        ]
      }
    },
    "person-skilling-bridge-load": {
      meta: buildMeta(query),
      insight: {
        id: "person-skilling-bridge-load",
        type: "people",
        title: "Jeff Skilling is carrying unusually high cross-group traffic",
        summary: "The executive office is serving as an active bridge across trading, finance, and legal rather than a final review layer.",
        whyFlagged: [
          "Skilling has the highest centrality score in the network this week.",
          "Cross-group routing rises when operating threads become ambiguous."
        ],
        severity: "high",
        score: 82,
        metrics: [
          { label: "Centrality score", value: "9.6 / 10" },
          { label: "Groups linked", value: "14" },
          { label: "Traffic share", value: "21%" }
        ],
        involvedPeople: ["Jeff Skilling", "Louise Kitchen", "Andrew Fastow"],
        involvedGroups: ["Executive", "Trading", "Finance"],
        timeline: [
          { at: "2001-06-15T11:25:00.000Z", label: "Executive routing expands", detail: "Operating questions begin arriving directly to the executive office." }
        ],
        supportingEmails: [
          {
            id: "email-107",
            subject: "Need one decision owner",
            from: "louise.kitchen@enron.com",
            to: ["jeff.skilling@enron.com"],
            cc: ["andrew.fastow@enron.com"],
            sentAt: "2001-06-15T11:25:00.000Z",
            snippet: "These issues are crossing desks fast enough that we need one clear owner before the next cycle starts.",
            reason: "Shows direct routing of cross-group coordination into the executive office."
          }
        ],
        relatedInsights: [
          {
            id: "topic-california-exposure-rising",
            title: "California exposure is becoming the dominant operating thread",
            type: "topic",
            severity: "critical",
            summary: "This topic is a major driver of executive routing."
          }
        ]
      }
    },
    "person-kitchen-cross-group-bridge": {
      meta: buildMeta(query),
      insight: {
        id: "person-kitchen-cross-group-bridge",
        type: "people",
        title: "Louise Kitchen is the key bridge across trading and operations",
        summary: "Kitchen repeatedly connects desk-level issue detection with company-level response coordination.",
        whyFlagged: [
          "Her bridge score is among the highest in the company this week.",
          "Trading and operations handoffs frequently pass through the same node."
        ],
        severity: "medium",
        score: 74,
        metrics: [
          { label: "Bridge score", value: "9.3 / 10" },
          { label: "Connected groups", value: "11" }
        ],
        involvedPeople: ["Louise Kitchen", "Greg Whalley", "Jeff Skilling"],
        involvedGroups: ["Trading", "Operations", "Executive"],
        timeline: [
          { at: "2001-06-16T07:40:00.000Z", label: "Bridge behavior intensifies", detail: "Operational issues begin surfacing through trading coordination threads." }
        ],
        supportingEmails: [
          {
            id: "email-108",
            subject: "Desk issues rolling into Monday",
            from: "louise.kitchen@enron.com",
            to: ["greg.whalley@enron.com"],
            cc: ["jeff.skilling@enron.com"],
            sentAt: "2001-06-16T07:40:00.000Z",
            snippet: "I am consolidating the desk issues into one thread so we do not fragment the Monday response.",
            reason: "Representative evidence of bridge behavior across groups."
          }
        ],
        relatedInsights: []
      }
    }
  };

  return details[id] ?? null;
}
