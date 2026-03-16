import {
  getMockBrief,
  getMockBottlenecks,
  getMockInsightDetail,
  getMockOverview,
  getMockPeople,
  getMockTopics
} from "@/lib/mocks";
import type {
  BriefResponse,
  BottlenecksResponse,
  InsightDetailResponse,
  OverviewResponse,
  PeopleResponse,
  TopicsResponse
} from "@/lib/types";
import type { DashboardQuery } from "@/lib/window";
import { toQueryString } from "@/lib/window";

const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS !== "false";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "");
const SITE_BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  process.env.SITE_URL?.replace(/\/$/, "") ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "");

function resolveApiUrl(path: string) {
  if (API_BASE_URL) {
    return `${API_BASE_URL}${path}`;
  }

  if (SITE_BASE_URL) {
    return `${SITE_BASE_URL}${path}`;
  }

  return path;
}

async function fetchContract<T>(path: string): Promise<T> {
  const url = resolveApiUrl(path);
  const response = await fetch(url, {
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${path}`);
  }

  return (await response.json()) as T;
}

async function fetchPriorityContract<T>(
  path: string,
  fallback: () => T | Promise<T>
): Promise<T> {
  const canAttemptLive = true;

  if (canAttemptLive) {
    try {
      return await fetchContract<T>(path);
    } catch (error) {
      if (!USE_MOCKS) {
        throw error;
      }
    }
  }

  return fallback();
}

export async function getOverview(query: DashboardQuery): Promise<OverviewResponse> {
  if (USE_MOCKS) {
    return getMockOverview(query);
  }

  return fetchContract<OverviewResponse>(`/api/overview${toQueryString(query)}`);
}

export async function getBrief(query: DashboardQuery): Promise<BriefResponse> {
  return fetchPriorityContract<BriefResponse>(
    `/api/brief${toQueryString(query)}`,
    () => getMockBrief(query)
  );
}

export async function getPeople(query: DashboardQuery): Promise<PeopleResponse> {
  return fetchPriorityContract<PeopleResponse>(
    `/api/people${toQueryString(query)}`,
    () => getMockPeople(query)
  );
}

export async function getTopics(query: DashboardQuery): Promise<TopicsResponse> {
  if (USE_MOCKS) {
    return getMockTopics(query);
  }

  return fetchContract<TopicsResponse>(`/api/topics${toQueryString(query)}`);
}

export async function getBottlenecks(
  query: DashboardQuery
): Promise<BottlenecksResponse> {
  if (USE_MOCKS) {
    return getMockBottlenecks(query);
  }

  return fetchContract<BottlenecksResponse>(
    `/api/bottlenecks${toQueryString(query)}`
  );
}

export async function getInsightDetail(
  id: string,
  query: DashboardQuery
): Promise<InsightDetailResponse | null> {
  return fetchPriorityContract<InsightDetailResponse | null>(
    `/api/insight/${id}${toQueryString(query)}`,
    () => getMockInsightDetail(id, query)
  );
}
