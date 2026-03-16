import type { NormalizedEmail, PersonActivityStats, TrendPoint, WindowBounds } from "@/lib/backend-types";
import { buildWindowBuckets } from "@/lib/server-window";

function ensurePersonStats(
  map: Map<string, PersonActivityStats>,
  person: string,
): PersonActivityStats {
  const existing = map.get(person);

  if (existing) {
    return existing;
  }

  const created: PersonActivityStats = {
    person,
    sentCount: 0,
    receivedCount: 0,
    ccCount: 0,
    urgentCount: 0,
    totalTouchpoints: 0,
    emailCount: 0,
    uniqueCorrespondents: new Set<string>(),
    groupCounts: new Map<string, number>(),
    crossGroupEmailCount: 0,
  };

  map.set(person, created);
  return created;
}

function incrementGroupCounts(
  stats: PersonActivityStats,
  groups: string[],
): void {
  for (const group of groups) {
    stats.groupCounts.set(group, (stats.groupCounts.get(group) ?? 0) + 1);
  }
}

export function aggregatePeopleActivity(
  emails: NormalizedEmail[],
): Map<string, PersonActivityStats> {
  const stats = new Map<string, PersonActivityStats>();

  for (const email of emails) {
    const crossGroup = email.groupHints.length >= 2;
    const directRecipients = Array.from(new Set(email.to));
    const ccRecipients = Array.from(new Set(email.cc));
    const sender = ensurePersonStats(stats, email.from);

    sender.sentCount += 1;
    sender.totalTouchpoints += Math.max(1, directRecipients.length + ccRecipients.length);
    sender.emailCount += 1;
    sender.urgentCount += email.urgencyScore > 0 ? 1 : 0;

    if (crossGroup) {
      sender.crossGroupEmailCount += 1;
    }

    incrementGroupCounts(sender, email.groupHints);

    for (const recipient of [...directRecipients, ...ccRecipients]) {
      sender.uniqueCorrespondents.add(recipient);
    }

    for (const recipient of directRecipients) {
      const recipientStats = ensurePersonStats(stats, recipient);
      recipientStats.receivedCount += 1;
      recipientStats.totalTouchpoints += 1;
      recipientStats.emailCount += 1;
      recipientStats.urgentCount += email.urgencyScore > 0 ? 1 : 0;

      if (crossGroup) {
        recipientStats.crossGroupEmailCount += 1;
      }

      recipientStats.uniqueCorrespondents.add(email.from);
      incrementGroupCounts(recipientStats, email.groupHints);
    }

    for (const recipient of ccRecipients) {
      const recipientStats = ensurePersonStats(stats, recipient);
      recipientStats.ccCount += 1;
      recipientStats.totalTouchpoints += 1;
      recipientStats.emailCount += 1;
      recipientStats.urgentCount += email.urgencyScore > 0 ? 1 : 0;

      if (crossGroup) {
        recipientStats.crossGroupEmailCount += 1;
      }

      recipientStats.uniqueCorrespondents.add(email.from);
      incrementGroupCounts(recipientStats, email.groupHints);
    }
  }

  return stats;
}

export function countCrossGroupEmails(emails: NormalizedEmail[]): number {
  return emails.filter((email) => email.groupHints.length >= 2).length;
}

export function countUrgentEmails(emails: NormalizedEmail[]): number {
  return emails.filter((email) => email.urgencyScore > 0).length;
}

export function buildDateHistogram(
  emails: NormalizedEmail[],
  bounds: WindowBounds,
): TrendPoint[] {
  const buckets = buildWindowBuckets(bounds);
  const start = new Date(bounds.startDate).getTime();

  for (const email of emails) {
    const bucketIndex = Math.floor((email.timestamp - start) / bounds.bucketSizeMs);

    if (bucketIndex >= 0 && bucketIndex < buckets.length) {
      buckets[bucketIndex] = {
        ...buckets[bucketIndex],
        count: buckets[bucketIndex].count + 1,
      };
    }
  }

  return buckets;
}

export function buildEntityCoOccurrence(
  emails: NormalizedEmail[],
): Map<string, number> {
  const pairs = new Map<string, number>();

  for (const email of emails) {
    const participants = Array.from(new Set(email.participants)).sort();

    for (let index = 0; index < participants.length; index += 1) {
      for (let otherIndex = index + 1; otherIndex < participants.length; otherIndex += 1) {
        const key = `${participants[index]}|${participants[otherIndex]}`;
        pairs.set(key, (pairs.get(key) ?? 0) + 1);
      }
    }
  }

  return pairs;
}
