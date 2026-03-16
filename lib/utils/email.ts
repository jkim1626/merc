import type { NormalizedEmail } from "@/lib/backend-types";
import { buildSyntheticEmailId, slugify } from "@/lib/utils/ids";

const ADDRESS_REGEX = /([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})/i;
const UNKNOWN_ADDRESS = "unknown@unknown.invalid";

const GROUP_KEYWORDS: Record<string, string[]> = {
  executive: ["ceo", "president", "chairman", "executive", "office", "communications"],
  legal: ["legal", "counsel", "attorney", "litigation", "regulatory"],
  finance: ["finance", "treasury", "accounting", "budget", "cash", "credit", "liquidity"],
  trading: ["trading", "trade", "market", "pricing", "desk", "risk", "hedge", "exposure"],
  operations: ["operations", "plant", "pipeline", "scheduling", "outage", "transport"],
  hr: ["hr", "human", "recruiting", "headcount", "staffing", "hiring"],
};

const URGENCY_KEYWORDS = [
  "urgent",
  "asap",
  "immediately",
  "today",
  "tonight",
  "critical",
  "escalate",
  "deadline",
  "approve",
  "approval",
  "sign off",
  "need answer",
];

function splitList(value: string): string[] {
  return value
    .split(/[,\n;]+/)
    .map((token) => token.trim())
    .filter(Boolean);
}

export function extractEmailAddress(value: string): string | null {
  const match = value.match(ADDRESS_REGEX);

  if (match?.[1]) {
    return match[1].toLowerCase();
  }

  const cleaned = value.trim().toLowerCase();

  if (cleaned.includes("@")) {
    return cleaned;
  }

  return null;
}

export function parseEmailList(value: unknown): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return Array.from(
      new Set(
        value.flatMap((entry) =>
          typeof entry === "string" ? parseEmailList(entry) : [],
        ),
      ),
    );
  }

  if (typeof value !== "string") {
    return [];
  }

  return Array.from(
    new Set(
      splitList(value)
        .map((token) => extractEmailAddress(token))
        .filter((token): token is string => Boolean(token)),
    ),
  );
}

export function normalizeSubject(subject: unknown): string {
  if (typeof subject !== "string" || !subject.trim()) {
    return "no subject";
  }

  let normalized = subject.trim();

  while (/^(re|fw|fwd)\s*:/i.test(normalized)) {
    normalized = normalized.replace(/^(re|fw|fwd)\s*:\s*/i, "");
  }

  normalized = normalized.replace(/^\[[^\]]+\]\s*/g, "");
  normalized = normalized.replace(/\s+/g, " ").trim();

  return normalized || "no subject";
}

export function stripQuotedText(body: string): string {
  const markers = [
    "\n-----Original Message-----",
    "\nFrom:",
    "\n>",
  ];

  let stripped = body;

  for (const marker of markers) {
    const index = stripped.indexOf(marker);

    if (index >= 0) {
      stripped = stripped.slice(0, index);
    }
  }

  return stripped.replace(/\s+/g, " ").trim();
}

export function buildSnippet(body: string, maxLength = 220): string {
  const stripped = stripQuotedText(body);
  const source = stripped || body;

  if (!source) {
    return "";
  }

  if (source.length <= maxLength) {
    return source;
  }

  return `${source.slice(0, maxLength - 1).trimEnd()}...`;
}

export function isInternalEnronAddress(address: string): boolean {
  return address.toLowerCase().endsWith("@enron.com");
}

function inferGroupHints(values: Array<string | undefined>): string[] {
  const haystack = values.filter(Boolean).join(" ").toLowerCase();
  const groups = Object.entries(GROUP_KEYWORDS)
    .filter(([, keywords]) => keywords.some((keyword) => haystack.includes(keyword)))
    .map(([group]) => group);

  return Array.from(new Set(groups));
}

function computeUrgencySignals(subject: string, body: string): string[] {
  const haystack = `${subject} ${body}`.toLowerCase();

  return URGENCY_KEYWORDS.filter((keyword) => haystack.includes(keyword));
}

function countReplyDepth(subject: string): number {
  const matches = subject.match(/\b(re|fw|fwd)\s*:/gi);
  return matches?.length ?? 0;
}

type RawRecord = Record<string, unknown> & {
  attributes?: Record<string, unknown>;
};

function flattenRecord(record: RawRecord): Record<string, unknown> {
  if (record.attributes && typeof record.attributes === "object") {
    return {
      ...record.attributes,
      id: record.id ?? record.attributes.id,
      message_id: record.message_id ?? record.attributes.message_id,
    };
  }

  return record;
}

export function normalizeEmailRecord(record: unknown): NormalizedEmail | null {
  if (!record || typeof record !== "object") {
    return null;
  }

  const flat = flattenRecord(record as RawRecord);
  const dateValue = flat.date;

  if (typeof dateValue !== "string") {
    return null;
  }

  const timestamp = new Date(dateValue).getTime();

  if (Number.isNaN(timestamp)) {
    return null;
  }

  const from =
    (typeof flat.from === "string" && extractEmailAddress(flat.from)) || UNKNOWN_ADDRESS;
  const to = parseEmailList(flat.to);
  const cc = parseEmailList(flat.cc);
  const participants = Array.from(new Set([from, ...to, ...cc]));
  const subject = typeof flat.subject === "string" ? flat.subject.trim() : "No subject";
  const body = typeof flat.body === "string" ? flat.body.trim() : "";
  const user = typeof flat.user === "string" ? flat.user.trim() : undefined;
  const folder = typeof flat.folder === "string" ? flat.folder.trim() : undefined;
  const normalizedSubject = normalizeSubject(subject);
  const urgencySignals = computeUrgencySignals(subject, body);
  const id =
    (typeof flat.id === "string" && flat.id) ||
    (typeof flat.message_id === "string" && flat.message_id) ||
    buildSyntheticEmailId([dateValue, from, normalizedSubject]);

  return {
    id,
    messageId: typeof flat.message_id === "string" ? flat.message_id : undefined,
    date: new Date(timestamp).toISOString(),
    timestamp,
    from,
    to,
    cc,
    participants,
    subject,
    subjectKey: normalizedSubject,
    body,
    snippet: buildSnippet(body || normalizedSubject),
    user,
    folder,
    groupHints: inferGroupHints([
      from,
      ...participants,
      subject,
      body.slice(0, 500),
      user,
      folder,
    ]),
    urgencyScore: urgencySignals.length,
    urgencySignals,
    replyDepth: countReplyDepth(subject),
    threadKey: slugify(normalizedSubject),
    isInternal: participants.length > 0 && participants.every(isInternalEnronAddress),
  };
}
