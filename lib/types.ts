import type { WindowOption } from "@/lib/window";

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

export interface InsightSummary {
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
  evidenceEmailIds: string[];
}

export interface OverviewKpi {
  key: "email_volume" | "delta_vs_prior" | "cross_group_rate" | "attention_count";
  label: string;
  value: string;
  delta: string;
  direction: Direction;
  description: string;
}

export interface OverviewTrendPoint {
  date: string;
  volume: number;
  priorVolume: number;
  crossGroupRate: number;
  attentionCount: number;
}

export interface TopicPreview {
  id: string;
  name: string;
  volume: number;
  delta: string;
  direction: Direction;
  associatedPeople: string[];
  insightId: string;
}

export interface PersonPreview {
  id: string;
  name: string;
  title: string;
  group: string;
  messageVolume: number;
  delta: string;
  concentrationRisk: string;
  insightId: string;
}

export interface OverviewResponse {
  meta: ApiMeta;
  kpis: OverviewKpi[];
  volumeTrend: OverviewTrendPoint[];
  alerts: InsightSummary[];
  risingTopics: TopicPreview[];
  topPeople: PersonPreview[];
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

export interface TopicTrendSeries {
  topicId: string;
  topicName: string;
  points: Array<{
    date: string;
    volume: number;
  }>;
}

export interface TopicEntry {
  id: string;
  name: string;
  summary: string;
  volume: number;
  delta: string;
  direction: Direction;
  people: string[];
  groups: string[];
  evidenceEmailIds: string[];
  insightId: string;
}

export interface TopicsResponse {
  meta: ApiMeta;
  topThemes: TopicEntry[];
  risingThemes: TopicEntry[];
  trendSeries: TopicTrendSeries[];
}

export type BottleneckType =
  | "slow_chain"
  | "escalation"
  | "exec_involvement"
  | "legal_finance"
  | "overload";

export interface BottleneckItem {
  id: string;
  title: string;
  type: BottleneckType;
  severity: Severity;
  score: number;
  summary: string;
  whyFlagged: string[];
  involvedPeople: string[];
  involvedGroups: string[];
  metrics: MetricPill[];
  evidenceEmailIds: string[];
  insightId: string;
}

export interface BottlenecksResponse {
  meta: ApiMeta;
  bottlenecks: BottleneckItem[];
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
  whyNow: string[];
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
