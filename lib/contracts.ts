export type WindowOption = "24h" | "7d" | "30d" | "90d";
export type DataSource = "mock" | "live";
export type Severity = "low" | "medium" | "high" | "critical";
export type InsightType = "overview" | "people" | "topic" | "bottleneck";
export type Direction = "up" | "down" | "flat";

export interface ApiMeta {
  window: WindowOption;
  asOf: string;
  generatedAt: string;
  dataSource: DataSource;
}

export interface MetricPill {
  label: string;
  value: string;
  change?: string;
  direction?: Direction;
}

export interface EvidenceEmail {
  id: string;
  subject: string;
  from: string;
  to: string[];
  cc: string[];
  sentAt: string;
  snippet: string;
  reason: string;
}

export interface PersonRankingEntry {
  id: string;
  name: string;
  title: string;
  group: string;
  centralityScore: number;
  bridgeScore: number;
  overloadScore: number;
  communicationShare: number;
  rationale: string;
  metrics: MetricPill[];
  insightId: string;
}

export interface CommunicationPair {
  id: string;
  people: [string, string];
  volume: number;
  concentration: number;
  summary: string;
  insightId: string;
}

export interface PeopleResponse {
  meta: ApiMeta;
  mostCentral: PersonRankingEntry[];
  bridgePeople: PersonRankingEntry[];
  overloadedPeople: PersonRankingEntry[];
  topPairs: CommunicationPair[];
}

export interface BriefMetricChip {
  label: string;
  value: string;
}

export interface BriefBullet {
  id: string;
  title: string;
  summary: string;
  severity: Severity;
  why: string[];
  metricChips: BriefMetricChip[];
  linkedInsightIds: string[];
  primaryEvidenceEmailIds: string[];
}

export interface RecommendedAction {
  id: string;
  title: string;
  summary: string;
  severity: Severity;
  executiveSummary?: string;
  whyNow: string[];
  steps?: string[];
  owners: string[];
  timeHorizon?: "short" | "medium" | "long";
  projectedLatency?: string;
  escalationPath?: string[];
  linkedInsightIds: string[];
  primaryEvidenceEmailIds: string[];
}

export interface BriefResponse {
  meta: ApiMeta;
  companyHealth: BriefBullet[];
  whatChanged: BriefBullet[];
  recommendedActions: RecommendedAction[];
}

export interface TimelineEvent {
  at: string;
  label: string;
  detail: string;
}

export interface RelatedInsight {
  id: string;
  title: string;
  type: InsightType;
  severity: Severity;
  summary: string;
}

export interface InsightDetail {
  id: string;
  type: InsightType;
  title: string;
  summary: string;
  whyFlagged: string[];
  severity: Severity;
  score: number;
  metrics: MetricPill[];
  involvedPeople: string[];
  involvedGroups: string[];
  timeline: TimelineEvent[];
  supportingEmails: EvidenceEmail[];
  relatedInsights: RelatedInsight[];
}

export interface InsightDetailResponse {
  meta: ApiMeta;
  insight: InsightDetail;
}
