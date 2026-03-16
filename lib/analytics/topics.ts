import { getWindowEmailDataset } from "@/lib/data/emails";
import type {
  NormalizedEmail,
  TopicBucketStats,
  TopicInsight,
  TopicPreview,
  TopicsResponse,
} from "@/lib/backend-types";
import { selectEvidence } from "@/lib/analytics/evidence";
import { buildInsightId } from "@/lib/utils/ids";

const TOPIC_LEXICON = [
  {
    key: "power-markets",
    label: "Power Markets",
    keywords: ["power", "california", "market", "pricing", "west desk"],
  },
  {
    key: "trading-risk",
    label: "Trading & Risk",
    keywords: ["trading", "risk", "exposure", "counterparty", "credit"],
  },
  {
    key: "contracts-approvals",
    label: "Contracts & Approvals",
    keywords: ["approval", "approve", "contract", "sign off", "review", "guarantee"],
  },
  {
    key: "finance-liquidity",
    label: "Finance & Liquidity",
    keywords: ["finance", "treasury", "liquidity", "cash", "budget", "credit"],
  },
  {
    key: "operations-staffing",
    label: "Operations & Staffing",
    keywords: ["operations", "outage", "scheduling", "staffing", "headcount", "recruiting"],
  },
  {
    key: "board-executive",
    label: "Board & Executive Prep",
    keywords: ["board", "executive", "chairman", "president", "review"],
  },
];

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "from",
  "that",
  "this",
  "need",
  "today",
  "update",
  "review",
  "re",
  "fw",
  "fwd",
  "no",
  "subject",
]);

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (match) => match.toUpperCase());
}

function fallbackTopic(email: NormalizedEmail): { key: string; label: string } {
  const words = email.subjectKey
    .split(/\s+/)
    .map((part) => part.toLowerCase())
    .filter((part) => part.length > 2 && !STOPWORDS.has(part))
    .slice(0, 3);

  if (words.length === 0) {
    return {
      key: "general-coordination",
      label: "General Coordination",
    };
  }

  return {
    key: words.join("-"),
    label: titleCase(words.join(" ")),
  };
}

export function detectTopic(email: NormalizedEmail): { key: string; label: string } {
  const haystack = `${email.subject} ${email.body}`.toLowerCase();

  for (const topic of TOPIC_LEXICON) {
    if (topic.keywords.some((keyword) => haystack.includes(keyword))) {
      return {
        key: topic.key,
        label: topic.label,
      };
    }
  }

  return fallbackTopic(email);
}

function topParticipants(emails: NormalizedEmail[]): string[] {
  const counts = new Map<string, number>();

  for (const email of emails) {
    for (const participant of email.participants) {
      counts.set(participant, (counts.get(participant) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)
    .map(([participant]) => participant);
}

export function buildTopicStats(
  current: NormalizedEmail[],
  prior: NormalizedEmail[],
): TopicBucketStats[] {
  const map = new Map<string, TopicBucketStats>();

  const ensureBucket = (key: string, label: string): TopicBucketStats => {
    const existing = map.get(key);

    if (existing) {
      return existing;
    }

    const created: TopicBucketStats = {
      key,
      label,
      currentCount: 0,
      priorCount: 0,
      distinctPeople: new Set<string>(),
      groups: new Set<string>(),
      emails: [],
      priorEmails: [],
    };

    map.set(key, created);
    return created;
  };

  for (const email of current) {
    const topic = detectTopic(email);
    const bucket = ensureBucket(topic.key, topic.label);
    bucket.currentCount += 1;
    bucket.emails.push(email);

    for (const participant of email.participants) {
      bucket.distinctPeople.add(participant);
    }

    for (const group of email.groupHints) {
      bucket.groups.add(group);
    }
  }

  for (const email of prior) {
    const topic = detectTopic(email);
    const bucket = ensureBucket(topic.key, topic.label);
    bucket.priorCount += 1;
    bucket.priorEmails.push(email);
  }

  return Array.from(map.values());
}

export function computeTopicPreviews(
  current: NormalizedEmail[],
  prior: NormalizedEmail[],
  limit = 5,
): TopicPreview[] {
  return computeTopicInsights(current, prior, limit);
}

export function computeTopicInsights(
  current: NormalizedEmail[],
  prior: NormalizedEmail[],
  limit = 20,
): TopicInsight[] {
  return buildTopicStats(current, prior)
    .filter((topic) => topic.currentCount > 0)
    .map((topic) => {
      const delta = topic.currentCount - topic.priorCount;
      const risingScore =
        0.7 * delta +
        5 * Math.log2((topic.currentCount + 1) / (topic.priorCount + 1)) +
        0.3 * topic.distinctPeople.size;

      return {
        id: buildInsightId("topic", topic.key),
        label: topic.label,
        currentCount: topic.currentCount,
        priorCount: topic.priorCount,
        delta,
        risingScore: Number(risingScore.toFixed(2)),
        people: topParticipants(topic.emails),
        summary:
          delta > 0
            ? `${topic.label} is up ${delta} emails versus the prior window.`
            : `${topic.label} is stable relative to the prior window.`,
        associatedGroups: Array.from(topic.groups).slice(0, 4),
        evidence: selectEvidence(topic.emails, {
          reason: `Representative evidence for ${topic.label}.`,
          limit: 2,
          subjectTerms: [topic.label.toLowerCase()],
        }),
      };
    })
    .sort((left, right) => {
      if (right.risingScore !== left.risingScore) {
        return right.risingScore - left.risingScore;
      }

      return right.currentCount - left.currentCount;
    })
    .slice(0, limit);
}

export async function buildTopicsResponse(params: {
  window?: string | null;
  asOf?: string | null;
  limit?: number;
}): Promise<TopicsResponse> {
  const dataset = await getWindowEmailDataset(params);

  return {
    meta: dataset.meta,
    topics: computeTopicInsights(dataset.current, dataset.prior, params.limit),
  };
}
