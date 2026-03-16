export type WindowValue = "24h" | "7d" | "14d" | "30d" | "90d";
export type DataSource = "turbopuffer" | "mock";
export type InsightType = "alert" | "person" | "topic" | "bottleneck";
export type BottleneckKind =
  | "overload"
  | "approval_chain"
  | "escalation"
  | "chokepoint";
export type BriefSeverity = "low" | "medium" | "high" | "critical";
export type BriefDataSource = "mock" | "live";
export type BriefTimeHorizon = "short" | "medium" | "long";

export interface WindowBounds {
  window: WindowValue;
  asOf: string;
  startDate: string;
  endDate: string;
  compareStartDate: string;
  compareEndDate: string;
  bucketSizeMs: number;
}

export interface ApiMeta {
  window: WindowValue;
  asOf: string;
  startDate: string;
  endDate: string;
  compareStartDate: string;
  compareEndDate: string;
  source: DataSource;
  sampled: boolean;
  sampleSize: number;
  currentEmailCount: number;
  priorEmailCount: number;
  warnings: string[];
}

export interface EvidenceEmail {
  id: string;
  messageId?: string;
  date: string;
  subject: string;
  snippet: string;
  from: string;
  to: string[];
  cc: string[];
  participants: string[];
  reason: string;
}

export interface InsightSummary {
  id: string;
  type: InsightType;
  title: string;
  summary: string;
  severity: number;
  score: number;
  whyFlagged: string[];
  involvedPeople: string[];
  involvedGroups: string[];
  metrics: Record<string, string | number>;
  evidence: EvidenceEmail[];
}

export interface OverviewKpi {
  key: "emailVolume" | "deltaVsPrior" | "crossGroupRate" | "attentionCount";
  label: string;
  value: number;
  unit: "count" | "percent";
  delta?: number;
  direction: "up" | "down" | "flat";
}

export interface TrendPoint {
  bucketStart: string;
  bucketLabel: string;
  count: number;
}

export interface PersonPreview {
  id: string;
  person: string;
  groupHint?: string;
  emailCount: number;
  totalTouchpoints: number;
  sentCount: number;
  receivedCount: number;
  score: number;
  explanation: string;
}

export interface TopicPreview {
  id: string;
  label: string;
  currentCount: number;
  priorCount: number;
  delta: number;
  risingScore: number;
  people: string[];
  summary: string;
  evidence: EvidenceEmail[];
}

export interface BottleneckSnapshot {
  id: string;
  kind: BottleneckKind;
  title: string;
  severity: number;
  summary: string;
  impactedPeople: string[];
  impactedGroups: string[];
  evidence: EvidenceEmail[];
}

export interface OverviewResponse {
  meta: ApiMeta;
  kpis: OverviewKpi[];
  volumeSeries: TrendPoint[];
  alerts: InsightSummary[];
  topPeople: PersonPreview[];
  topTopics: TopicPreview[];
  topBottlenecks: BottleneckSnapshot[];
}

export interface PersonInsight extends PersonPreview {
  scores: {
    centrality: number;
    bridge: number;
    overload: number;
  };
  metrics: Record<string, number>;
  evidence: EvidenceEmail[];
}

export interface PeopleResponse {
  meta: ApiMeta;
  people: PersonInsight[];
}

export interface TopicInsight extends TopicPreview {
  associatedGroups: string[];
}

export interface TopicsResponse {
  meta: ApiMeta;
  topics: TopicInsight[];
}

export interface BottleneckInsight extends BottleneckSnapshot {
  metrics: Record<string, number>;
  whyFlagged: string[];
}

export interface BottlenecksResponse {
  meta: ApiMeta;
  bottlenecks: BottleneckInsight[];
}

export interface InsightDetail {
  id: string;
  type: InsightType;
  title: string;
  summary: string;
  whyFlagged: string[];
  metrics: Record<string, string | number>;
  timeline: TrendPoint[];
  involvedPeople: string[];
  involvedGroups: string[];
  supportingEmails: EvidenceEmail[];
}

export interface InsightDetailResponse {
  meta: ApiMeta;
  insight: InsightDetail | null;
}

export interface BriefMetricChip {
  label: string;
  value: string;
}

export interface BriefBullet {
  id: string;
  title: string;
  summary: string;
  severity: BriefSeverity;
  why: string[];
  metricChips: BriefMetricChip[];
  linkedInsightIds: string[];
  primaryEvidenceEmailIds: string[];
}

export interface RecommendedAction {
  id: string;
  title: string;
  summary: string;
  severity: BriefSeverity;
  executiveSummary?: string;
  whyNow: string[];
  steps?: string[];
  owners: string[];
  timeHorizon?: BriefTimeHorizon;
  projectedLatency?: string;
  escalationPath?: string[];
  linkedInsightIds: string[];
  primaryEvidenceEmailIds: string[];
}

export interface BriefResponse {
  meta: {
    window: WindowValue;
    asOf: string;
    generatedAt: string;
    dataSource: BriefDataSource;
  };
  companyHealth: BriefBullet[];
  whatChanged: BriefBullet[];
  recommendedActions: RecommendedAction[];
}

export interface NormalizedEmail {
  id: string;
  messageId?: string;
  date: string;
  timestamp: number;
  from: string;
  to: string[];
  cc: string[];
  participants: string[];
  subject: string;
  subjectKey: string;
  body: string;
  snippet: string;
  user?: string;
  folder?: string;
  groupHints: string[];
  urgencyScore: number;
  urgencySignals: string[];
  replyDepth: number;
  threadKey: string;
  isInternal: boolean;
}

export interface WindowedEmailDataset {
  bounds: WindowBounds;
  meta: ApiMeta;
  current: NormalizedEmail[];
  prior: NormalizedEmail[];
}

export interface PersonActivityStats {
  person: string;
  sentCount: number;
  receivedCount: number;
  ccCount: number;
  urgentCount: number;
  totalTouchpoints: number;
  emailCount: number;
  uniqueCorrespondents: Set<string>;
  groupCounts: Map<string, number>;
  crossGroupEmailCount: number;
}

export interface TopicBucketStats {
  key: string;
  label: string;
  currentCount: number;
  priorCount: number;
  distinctPeople: Set<string>;
  groups: Set<string>;
  emails: NormalizedEmail[];
  priorEmails: NormalizedEmail[];
}
