import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";

import { buildDeterministicRecommendedActions, type BriefSignalBundle } from "@/lib/brief/signals";
import { getOpenAIClient, getOpenAIConfig } from "@/lib/openai";
import type { RecommendedAction } from "@/lib/backend-types";
import { slugify } from "@/lib/utils/ids";

const actionSchema = z.object({
  title: z.string().min(3).max(120),
  summary: z.string().min(10).max(320),
  severity: z.enum(["low", "medium", "high", "critical"]),
  executiveSummary: z.string().min(10).max(220).optional(),
  whyNow: z.array(z.string().min(3).max(180)).min(1).max(3),
  steps: z.array(z.string().min(5).max(180)).min(2).max(5).optional(),
  owners: z.array(z.string().min(1).max(120)).max(4).default([]),
  timeHorizon: z.enum(["short", "medium", "long"]).optional(),
  projectedLatency: z.string().min(2).max(80).optional(),
  escalationPath: z.array(z.string().min(1).max(120)).max(4).optional(),
  linkedInsightIds: z.array(z.string().min(1).max(160)).min(1).max(4),
  primaryEvidenceEmailIds: z.array(z.string().min(1).max(160)).min(1).max(4),
});

const recommendationEnvelopeSchema = z.object({
  actions: z.array(actionSchema).min(3).max(5),
});

function timeoutAfter(ms: number): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(`OpenAI recommendation synthesis timed out after ${ms}ms.`)), ms);
  });
}

function sanitizeRecommendedActions(
  actions: z.infer<typeof actionSchema>[],
  bundle: BriefSignalBundle,
): RecommendedAction[] {
  const knownInsightIds = new Set(
    bundle.recommendationCandidates.flatMap((signal) => signal.linkedInsightIds),
  );
  const knownEvidenceIds = new Set(
    bundle.recommendationCandidates.flatMap((signal) => signal.primaryEvidenceEmailIds),
  );
  const fallbackSignal = bundle.recommendationCandidates[0];

  return actions.slice(0, 5).map((action, index) => {
    const linkedInsightIds = action.linkedInsightIds.filter((id) => knownInsightIds.has(id));
    const primaryEvidenceEmailIds = action.primaryEvidenceEmailIds.filter((id) =>
      knownEvidenceIds.has(id),
    );
    const owners = Array.from(
      new Set(action.owners.filter(Boolean).slice(0, 4)),
    );

    return {
      id: `action-${slugify(action.title || `recommended-action-${index + 1}`)}`,
      title: action.title,
      summary: action.summary,
      severity: action.severity,
      executiveSummary: action.executiveSummary,
      whyNow: action.whyNow.slice(0, 3),
      steps: action.steps?.slice(0, 5),
      owners: owners.length > 0 ? owners : fallbackSignal?.owners ?? [],
      timeHorizon: action.timeHorizon,
      projectedLatency: action.projectedLatency,
      escalationPath: action.escalationPath?.slice(0, 4),
      linkedInsightIds:
        linkedInsightIds.length > 0
          ? linkedInsightIds
          : fallbackSignal?.linkedInsightIds.slice(0, 2) ?? [],
      primaryEvidenceEmailIds:
        primaryEvidenceEmailIds.length > 0
          ? primaryEvidenceEmailIds
          : fallbackSignal?.primaryEvidenceEmailIds.slice(0, 2) ?? [],
    };
  });
}

export async function synthesizeRecommendedActions(
  bundle: BriefSignalBundle,
): Promise<{ actions: RecommendedAction[]; mode: "openai" | "fallback" }> {
  const config = getOpenAIConfig();

  if (!config.enabled || !config.model) {
    return {
      actions: buildDeterministicRecommendedActions(bundle.recommendationCandidates),
      mode: "fallback",
    };
  }

  try {
    const client = getOpenAIClient();
    const inputPayload = {
      meta: bundle.meta,
      companyHealth: bundle.companyHealth,
      whatChanged: bundle.whatChanged,
      recommendationCandidates: bundle.recommendationCandidates.map((signal) => ({
        id: signal.id,
        title: signal.title,
        summary: signal.summary,
        severity: signal.severity,
        why: signal.why,
        owners: signal.owners,
        linkedInsightIds: signal.linkedInsightIds,
        primaryEvidenceEmailIds: signal.primaryEvidenceEmailIds,
        evidence: signal.evidence.map((email) => ({
          id: email.id,
          subject: email.subject,
          snippet: email.snippet,
          reason: email.reason,
        })),
      })),
      topBottlenecks: bundle.topBottlenecks.slice(0, 3),
      topPeople: bundle.topPeople.slice(0, 3).map((person) => ({
        id: person.id,
        person: person.person,
        scores: person.scores,
        metrics: person.metrics,
      })),
      topTopics: bundle.topTopics.slice(0, 3).map((topic) => ({
        id: topic.id,
        label: topic.label,
        currentCount: topic.currentCount,
        priorCount: topic.priorCount,
        delta: topic.delta,
        risingScore: topic.risingScore,
      })),
    };
    const response = await Promise.race([
      client.responses.parse({
        model: config.model,
        input: [
          {
            role: "system",
            content: [
              {
                type: "input_text",
                text:
                  "You are generating executive operating recommendations for the CEO of Enron. Use only the structured signals and evidence provided. Do not invent facts. Prefer specific, actionable, organization-level recommendations. Avoid generic advice such as 'improve communication' unless it is tied to a named signal. For each action, include a concise executiveSummary and a short ordered steps list grounded in the provided signals. Return 3 to 5 actions.",
              },
            ],
          },
          {
            role: "user",
            content: [
              {
                type: "input_text",
                text: JSON.stringify(inputPayload),
              },
            ],
          },
        ],
        text: {
          format: zodTextFormat(recommendationEnvelopeSchema, "brief_recommendations"),
        },
      }),
      timeoutAfter(12000),
    ]);
    const parsed = response.output_parsed;

    if (!parsed?.actions?.length) {
      throw new Error("OpenAI returned no recommended actions.");
    }

    return {
      actions: sanitizeRecommendedActions(parsed.actions, bundle),
      mode: "openai",
    };
  } catch {
    return {
      actions: buildDeterministicRecommendedActions(bundle.recommendationCandidates),
      mode: "fallback",
    };
  }
}
