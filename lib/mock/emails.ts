import type { NormalizedEmail, WindowBounds, WindowedEmailDataset } from "@/lib/backend-types";
import { normalizeEmailRecord } from "@/lib/utils/email";
import { buildApiMeta } from "@/lib/server-window";

const DAY_MS = 24 * 60 * 60 * 1000;

interface MockSeed {
  period: "current" | "prior";
  hoursBeforeEnd: number;
  from: string;
  to: string[];
  cc?: string[];
  subject: string;
  body: string;
  user?: string;
  folder?: string;
  message_id: string;
}

interface VariantSeedTemplate {
  hoursBeforeEnd: number;
  from: string;
  to: string[];
  cc?: string[];
  subject: string;
  body: string;
  user?: string;
  folder?: string;
}

const MOCK_SEEDS: MockSeed[] = [
  {
    period: "current",
    hoursBeforeEnd: 6,
    from: "jeff.skilling@enron.com",
    to: ["rick.buy@enron.com", "mark.taylor@enron.com"],
    cc: ["sara.shackleton@enron.com"],
    subject: "Urgent: California power exposure update",
    body:
      "Need an updated exposure view before the executive review today. We need current positions, market risk, and any counterparties requiring escalation.",
    user: "skilling-j",
    folder: "executive/inbox",
    message_id: "mock-current-001",
  },
  {
    period: "current",
    hoursBeforeEnd: 5,
    from: "rick.buy@enron.com",
    to: ["jeff.skilling@enron.com", "mark.taylor@enron.com"],
    subject: "Re: Urgent: California power exposure update",
    body:
      "Trading is still carrying concentrated west exposure. We can send the revised numbers in the next hour, but the credit side may need to sign off.",
    user: "buy-r",
    folder: "trading/market-risk",
    message_id: "mock-current-002",
  },
  {
    period: "current",
    hoursBeforeEnd: 28,
    from: "andy.fastow@enron.com",
    to: ["ben.glisan@enron.com", "jeff.skilling@enron.com"],
    cc: ["sara.shackleton@enron.com"],
    subject: "Approval needed today: liquidity review",
    body:
      "Finance needs approval today on the liquidity memo. Legal has open language on guarantees and we need executive sign off before end of day.",
    user: "fastow-a",
    folder: "finance/approvals",
    message_id: "mock-current-003",
  },
  {
    period: "current",
    hoursBeforeEnd: 26,
    from: "ben.glisan@enron.com",
    to: ["andy.fastow@enron.com", "sara.shackleton@enron.com"],
    cc: ["jeff.skilling@enron.com"],
    subject: "Re: Approval needed today: liquidity review",
    body:
      "Treasury is ready once legal confirms the contract language. This cannot slip another day.",
    user: "glisan-b",
    folder: "finance/treasury",
    message_id: "mock-current-004",
  },
  {
    period: "current",
    hoursBeforeEnd: 24,
    from: "sara.shackleton@enron.com",
    to: ["andy.fastow@enron.com", "ben.glisan@enron.com"],
    cc: ["jeff.skilling@enron.com"],
    subject: "Re: Approval needed today: liquidity review",
    body:
      "Legal can approve once the indemnity clause is tightened. The document is still moving through too many hands.",
    user: "shackleton-s",
    folder: "legal/contracts",
    message_id: "mock-current-005",
  },
  {
    period: "current",
    hoursBeforeEnd: 48,
    from: "lou.pai@enron.com",
    to: ["mark.taylor@enron.com", "rick.buy@enron.com"],
    subject: "Outage impact on west desk scheduling",
    body:
      "Operations flagged an outage affecting west desk scheduling. Trading and operations need one coordinated update by this afternoon.",
    user: "pai-l",
    folder: "operations/scheduling",
    message_id: "mock-current-006",
  },
  {
    period: "current",
    hoursBeforeEnd: 47,
    from: "mark.taylor@enron.com",
    to: ["lou.pai@enron.com", "rick.buy@enron.com"],
    subject: "Re: Outage impact on west desk scheduling",
    body:
      "We are waiting on the latest outage window before moving positions. Need final operations timing.",
    user: "taylor-m",
    folder: "trading/operations",
    message_id: "mock-current-007",
  },
  {
    period: "current",
    hoursBeforeEnd: 70,
    from: "rebecca.mark@enron.com",
    to: ["ben.glisan@enron.com", "andy.fastow@enron.com"],
    cc: ["hr.team@enron.com"],
    subject: "Budget variance and staffing freeze",
    body:
      "Finance is holding the staffing freeze until we understand the budget variance. Please send updated headcount plans.",
    user: "mark-r",
    folder: "finance/budget",
    message_id: "mock-current-008",
  },
  {
    period: "current",
    hoursBeforeEnd: 68,
    from: "hr.team@enron.com",
    to: ["rebecca.mark@enron.com", "ben.glisan@enron.com"],
    subject: "Re: Budget variance and staffing freeze",
    body:
      "HR needs clear exception criteria today because several recruiting decisions are blocked.",
    user: "hr-shared",
    folder: "hr/staffing",
    message_id: "mock-current-009",
  },
  {
    period: "current",
    hoursBeforeEnd: 90,
    from: "greg.whalley@enron.com",
    to: ["jeff.skilling@enron.com", "andy.fastow@enron.com"],
    subject: "Board prep on trading concentration",
    body:
      "For board prep, we need a concise narrative on concentrated positions, counterparties, and any liquidity constraints.",
    user: "whalley-g",
    folder: "executive/board",
    message_id: "mock-current-010",
  },
  {
    period: "current",
    hoursBeforeEnd: 88,
    from: "jeff.skilling@enron.com",
    to: ["greg.whalley@enron.com", "andy.fastow@enron.com"],
    subject: "Re: Board prep on trading concentration",
    body:
      "Keep this tight and evidence based. I want the concentration story and the key bottlenecks highlighted.",
    user: "skilling-j",
    folder: "executive/board",
    message_id: "mock-current-011",
  },
  {
    period: "current",
    hoursBeforeEnd: 110,
    from: "rick.buy@enron.com",
    to: ["mark.taylor@enron.com", "jeff.skilling@enron.com"],
    cc: ["ben.glisan@enron.com"],
    subject: "Counterparty credit escalation",
    body:
      "Escalating one counterparty credit question because the desk needs a decision before tonight.",
    user: "buy-r",
    folder: "trading/credit",
    message_id: "mock-current-012",
  },
  {
    period: "prior",
    hoursBeforeEnd: 20,
    from: "jeff.skilling@enron.com",
    to: ["rick.buy@enron.com"],
    subject: "California power exposure update",
    body:
      "Please send a lighter exposure summary for tomorrow morning. No executive review needed yet.",
    user: "skilling-j",
    folder: "executive/inbox",
    message_id: "mock-prior-001",
  },
  {
    period: "prior",
    hoursBeforeEnd: 18,
    from: "rick.buy@enron.com",
    to: ["jeff.skilling@enron.com"],
    subject: "Re: California power exposure update",
    body:
      "The desk has updated positions and no immediate escalation on the main counterparties.",
    user: "buy-r",
    folder: "trading/market-risk",
    message_id: "mock-prior-002",
  },
  {
    period: "prior",
    hoursBeforeEnd: 60,
    from: "andy.fastow@enron.com",
    to: ["ben.glisan@enron.com"],
    subject: "Liquidity review next week",
    body:
      "Treasury should prepare the next liquidity review. Legal is not blocked yet.",
    user: "fastow-a",
    folder: "finance/approvals",
    message_id: "mock-prior-003",
  },
  {
    period: "prior",
    hoursBeforeEnd: 84,
    from: "lou.pai@enron.com",
    to: ["mark.taylor@enron.com"],
    subject: "West desk scheduling update",
    body:
      "Operations is coordinating a routine scheduling change for the west desk.",
    user: "pai-l",
    folder: "operations/scheduling",
    message_id: "mock-prior-004",
  },
  {
    period: "prior",
    hoursBeforeEnd: 108,
    from: "rebecca.mark@enron.com",
    to: ["ben.glisan@enron.com"],
    subject: "Budget variance review",
    body:
      "Finance is reviewing the budget variance but staffing impacts are still limited.",
    user: "mark-r",
    folder: "finance/budget",
    message_id: "mock-prior-005",
  },
  {
    period: "prior",
    hoursBeforeEnd: 126,
    from: "greg.whalley@enron.com",
    to: ["jeff.skilling@enron.com"],
    subject: "Board prep on market activity",
    body:
      "For board prep, send the lighter market activity summary and avoid over-indexing on concentration unless it changes materially.",
    user: "whalley-g",
    folder: "executive/board",
    message_id: "mock-prior-006",
  },
];

const VARIANT_SEED_TEMPLATES: VariantSeedTemplate[][] = [
  [
    {
      hoursBeforeEnd: 8,
      from: "rick.buy@enron.com",
      to: ["jeff.skilling@enron.com", "mark.taylor@enron.com"],
      cc: ["ben.glisan@enron.com"],
      subject: "Urgent: west desk exposure needs sign-off",
      body:
        "The desk needs immediate sign-off on concentrated west exposure before positions roll tonight.",
      user: "buy-r",
      folder: "trading/market-risk",
    },
    {
      hoursBeforeEnd: 18,
      from: "mark.taylor@enron.com",
      to: ["rick.buy@enron.com", "jeff.skilling@enron.com"],
      subject: "Re: Urgent: west desk exposure needs sign-off",
      body:
        "Trading can move once the exposure threshold is approved, but the desk is holding a large west position now.",
      user: "taylor-m",
      folder: "trading/market-risk",
    },
    {
      hoursBeforeEnd: 32,
      from: "greg.whalley@enron.com",
      to: ["jeff.skilling@enron.com", "rick.buy@enron.com"],
      subject: "Need consolidated exposure summary for morning review",
      body:
        "Pull a single summary of the concentrated exposure and current escalation path for tomorrow morning.",
      user: "whalley-g",
      folder: "executive/board",
    },
  ],
  [
    {
      hoursBeforeEnd: 9,
      from: "ben.glisan@enron.com",
      to: ["andy.fastow@enron.com", "sara.shackleton@enron.com"],
      cc: ["jeff.skilling@enron.com"],
      subject: "Treasury approval is blocked on legal language",
      body:
        "Treasury is ready to move, but the document still needs legal language tightened before executive approval.",
      user: "glisan-b",
      folder: "finance/treasury",
    },
    {
      hoursBeforeEnd: 21,
      from: "sara.shackleton@enron.com",
      to: ["ben.glisan@enron.com", "andy.fastow@enron.com"],
      cc: ["jeff.skilling@enron.com"],
      subject: "Re: Treasury approval is blocked on legal language",
      body:
        "Legal will clear the packet once the guarantee section is narrowed and the approval path is shortened.",
      user: "shackleton-s",
      folder: "legal/contracts",
    },
    {
      hoursBeforeEnd: 38,
      from: "jeff.skilling@enron.com",
      to: ["andy.fastow@enron.com", "sara.shackleton@enron.com"],
      subject: "Condense the finance and legal decision path",
      body:
        "I want one owner on the finance and legal approval chain before this slips into another cycle.",
      user: "skilling-j",
      folder: "executive/inbox",
    },
  ],
  [
    {
      hoursBeforeEnd: 7,
      from: "lou.pai@enron.com",
      to: ["mark.taylor@enron.com", "rick.buy@enron.com"],
      subject: "Operations outage is forcing a desk reroute",
      body:
        "Operations needs one coordinated reroute plan because the outage window is changing desk coverage this afternoon.",
      user: "pai-l",
      folder: "operations/scheduling",
    },
    {
      hoursBeforeEnd: 16,
      from: "mark.taylor@enron.com",
      to: ["lou.pai@enron.com", "rick.buy@enron.com"],
      subject: "Re: Operations outage is forcing a desk reroute",
      body:
        "Trading is waiting on operations timing before moving positions, and the west desk is holding until we confirm the outage window.",
      user: "taylor-m",
      folder: "trading/operations",
    },
    {
      hoursBeforeEnd: 30,
      from: "rick.buy@enron.com",
      to: ["jeff.skilling@enron.com", "lou.pai@enron.com"],
      subject: "Escalation: outage is starting to affect trading decisions",
      body:
        "This is now affecting trading decisions and needs one operations owner plus an executive escalation point.",
      user: "buy-r",
      folder: "trading/escalations",
    },
  ],
  [
    {
      hoursBeforeEnd: 11,
      from: "rebecca.mark@enron.com",
      to: ["greg.whalley@enron.com", "ben.glisan@enron.com"],
      subject: "Budget variance is pulling senior review forward",
      body:
        "The budget variance review is moving faster than planned and now needs senior review before the next staff update.",
      user: "mark-r",
      folder: "finance/budget",
    },
    {
      hoursBeforeEnd: 23,
      from: "greg.whalley@enron.com",
      to: ["jeff.skilling@enron.com", "rebecca.mark@enron.com"],
      subject: "Re: Budget variance is pulling senior review forward",
      body:
        "We need the operating summary and the staffing implications in one note before this goes broader.",
      user: "whalley-g",
      folder: "executive/board",
    },
    {
      hoursBeforeEnd: 40,
      from: "jeff.skilling@enron.com",
      to: ["greg.whalley@enron.com", "ben.glisan@enron.com"],
      subject: "Keep the budget and staffing update tightly scoped",
      body:
        "Keep the update concise and highlight only the changes that require senior intervention this week.",
      user: "skilling-j",
      folder: "executive/inbox",
    },
  ],
];

function toMockEmail(seed: MockSeed, bounds: WindowBounds): NormalizedEmail {
  const baseEnd =
    seed.period === "current"
      ? new Date(bounds.endDate).getTime()
      : new Date(bounds.compareEndDate).getTime();
  const date = new Date(baseEnd - seed.hoursBeforeEnd * 60 * 60 * 1000).toISOString();
  const normalized = normalizeEmailRecord({
    ...seed,
    date,
    cc: seed.cc ?? [],
  });

  if (!normalized) {
    throw new Error(`Failed to build mock email seed ${seed.message_id}`);
  }

  return normalized;
}

function isWithinBounds(
  email: NormalizedEmail,
  bounds: WindowBounds,
  period: MockSeed["period"],
): boolean {
  const start =
    period === "current"
      ? new Date(bounds.startDate).getTime()
      : new Date(bounds.compareStartDate).getTime();
  const end =
    period === "current"
      ? new Date(bounds.endDate).getTime()
      : new Date(bounds.compareEndDate).getTime();

  return email.timestamp >= start && email.timestamp < end;
}

function dayIndex(dateIso: string): number {
  const date = new Date(dateIso);
  const yearStart = Date.UTC(date.getUTCFullYear(), 0, 1);

  return Math.floor((date.getTime() - yearStart) / DAY_MS);
}

function buildVariantSeeds(bounds: WindowBounds, period: MockSeed["period"]): MockSeed[] {
  const anchorDate = period === "current" ? bounds.endDate : bounds.compareEndDate;
  const variantIndex = dayIndex(anchorDate) % VARIANT_SEED_TEMPLATES.length;
  const templates = VARIANT_SEED_TEMPLATES[variantIndex];

  return templates.map((template, index) => ({
    ...template,
    period,
    message_id: `mock-${period}-variant-${variantIndex + 1}-${index + 1}`,
  }));
}

function recurrencePlan(
  bounds: WindowBounds,
  period: MockSeed["period"],
  emailCount: number,
): { offsets: readonly number[]; repeatSeedCount: number; startIndex: number } {
  const anchorDate = period === "current" ? bounds.endDate : bounds.compareEndDate;
  const variant = dayIndex(anchorDate) % 4;
  const plans = [
    { offsets: [7, 14, 21, 28], repeatSeedCount: 4 },
    { offsets: [7, 14, 28, 42, 56], repeatSeedCount: 5 },
    { offsets: [7, 21, 35, 49, 63, 84], repeatSeedCount: 3 },
    { offsets: [14, 28, 42, 56, 70], repeatSeedCount: 6 },
  ] as const;
  const plan = plans[variant];

  return {
    offsets: plan.offsets,
    repeatSeedCount: Math.min(plan.repeatSeedCount, emailCount),
    startIndex: emailCount > 0 ? dayIndex(anchorDate) % emailCount : 0,
  };
}

function expandRecurringEmails(
  emails: NormalizedEmail[],
  bounds: WindowBounds,
  period: MockSeed["period"],
): NormalizedEmail[] {
  if (emails.length === 0) {
    return emails;
  }

  const plan = recurrencePlan(bounds, period, emails.length);
  const rotatedEmails = Array.from({ length: plan.repeatSeedCount }, (_, index) => {
    return emails[(plan.startIndex + index) % emails.length];
  });
  const recurring = rotatedEmails.flatMap((email, index) =>
    plan.offsets.map((offsetDays, offsetIndex) => {
        const timestamp =
          email.timestamp -
          offsetDays * DAY_MS -
          index * 60 * 60 * 1000 -
          offsetIndex * 15 * 60 * 1000;

        return {
          ...email,
          id: `${email.id}-repeat-${offsetDays}d-v${plan.startIndex}-${offsetIndex}`,
          messageId: email.messageId
            ? `${email.messageId}-repeat-${offsetDays}d-v${plan.startIndex}-${offsetIndex}`
            : undefined,
          date: new Date(timestamp).toISOString(),
          timestamp,
        };
      }),
    )
    .filter((email) => isWithinBounds(email, bounds, period));

  return [...emails, ...recurring];
}

export function buildMockWindowDataset(
  bounds: WindowBounds,
  warnings: string[] = [],
): WindowedEmailDataset {
  const currentBase = [...MOCK_SEEDS.filter((seed) => seed.period === "current"), ...buildVariantSeeds(bounds, "current")]
    .map((seed) => toMockEmail(seed, bounds))
    .filter((email) => isWithinBounds(email, bounds, "current"));
  const priorBase = [...MOCK_SEEDS.filter((seed) => seed.period === "prior"), ...buildVariantSeeds(bounds, "prior")]
    .map((seed) => toMockEmail(seed, bounds))
    .filter((email) => isWithinBounds(email, bounds, "prior"));
  const current = expandRecurringEmails(currentBase, bounds, "current");
  const prior = expandRecurringEmails(priorBase, bounds, "prior");

  return {
    bounds,
    meta: buildApiMeta(bounds, {
      source: "mock",
      sampled: false,
      sampleSize: current.length + prior.length,
      currentEmailCount: current.length,
      priorEmailCount: prior.length,
      warnings,
    }),
    current,
    prior,
  };
}
