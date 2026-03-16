import type { EvidenceEmail, NormalizedEmail } from "@/lib/backend-types";

export interface EvidenceSelectionOptions {
  limit?: number;
  reason: string;
  people?: string[];
  groups?: string[];
  subjectTerms?: string[];
}

function scoreEmail(
  email: NormalizedEmail,
  options: EvidenceSelectionOptions,
): number {
  const people = new Set(options.people ?? []);
  const groups = new Set(options.groups ?? []);
  const subjectTerms = (options.subjectTerms ?? []).map((term) => term.toLowerCase());
  let score = email.urgencyScore * 3 + email.replyDepth;

  for (const participant of email.participants) {
    if (people.has(participant)) {
      score += 2;
    }
  }

  for (const group of email.groupHints) {
    if (groups.has(group)) {
      score += 1.5;
    }
  }

  const haystack = `${email.subject} ${email.body}`.toLowerCase();

  for (const term of subjectTerms) {
    if (haystack.includes(term)) {
      score += 1.5;
    }
  }

  score += email.timestamp / 1_000_000_000_000;
  return score;
}

function toEvidenceEmail(email: NormalizedEmail, reason: string): EvidenceEmail {
  return {
    id: email.id,
    messageId: email.messageId,
    date: email.date,
    subject: email.subject,
    snippet: email.snippet,
    from: email.from,
    to: email.to,
    cc: email.cc,
    participants: email.participants,
    reason,
  };
}

export function selectEvidence(
  emails: NormalizedEmail[],
  options: EvidenceSelectionOptions,
): EvidenceEmail[] {
  const seenThreads = new Set<string>();

  return emails
    .map((email) => ({
      email,
      score: scoreEmail(email, options),
    }))
    .sort((left, right) => right.score - left.score)
    .filter(({ email }) => {
      if (seenThreads.has(email.threadKey)) {
        return false;
      }

      seenThreads.add(email.threadKey);
      return true;
    })
    .slice(0, options.limit ?? 3)
    .map(({ email }) => toEvidenceEmail(email, options.reason));
}
