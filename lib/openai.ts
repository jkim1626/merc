import OpenAI from "openai";

let cachedClient: OpenAI | null = null;

export interface OpenAIConfig {
  apiKey?: string;
  model?: string;
  enabled: boolean;
}

export function getOpenAIConfig(): OpenAIConfig {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  const model = process.env.OPENAI_MODEL?.trim();

  return {
    apiKey,
    model,
    enabled: Boolean(apiKey && model),
  };
}

export function getOpenAIClient(): OpenAI {
  const config = getOpenAIConfig();

  if (!config.apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  if (!cachedClient) {
    cachedClient = new OpenAI({
      apiKey: config.apiKey,
    });
  }

  return cachedClient;
}
