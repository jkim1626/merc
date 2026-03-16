const DEFAULT_NAMESPACE = "enron-emails";
const DEFAULT_REGION = "gcp-us-central1";
const DEFAULT_MAX_EMAILS = 2000;

function parsePositiveInt(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? "", 10);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

export interface RuntimeConfig {
  apiKey?: string;
  namespace: string;
  region: string;
  maxEmailsPerWindow: number;
  useMocks: boolean;
  fallbackToMock: boolean;
}

export function getRuntimeConfig(): RuntimeConfig {
  const apiKey = process.env.TURBOPUFFER_API_KEY;
  const forcedMocks =
    process.env.ENRON_PULSE_USE_MOCKS === "1" || process.env.USE_MOCKS === "1";

  return {
    apiKey,
    namespace: process.env.TURBOPUFFER_NAMESPACE ?? DEFAULT_NAMESPACE,
    region: process.env.TURBOPUFFER_REGION ?? DEFAULT_REGION,
    maxEmailsPerWindow: parsePositiveInt(
      process.env.ENRON_PULSE_MAX_EMAILS_PER_WINDOW,
      DEFAULT_MAX_EMAILS,
    ),
    useMocks: forcedMocks || !apiKey,
    fallbackToMock: process.env.ENRON_PULSE_DISABLE_MOCK_FALLBACK !== "1",
  };
}
