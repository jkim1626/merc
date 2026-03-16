import { redirect } from "next/navigation";
import {
  buildDashboardHref,
  readDashboardQuery,
  type DashboardSearchParams
} from "@/lib/window";

interface BriefPageProps {
  searchParams?: DashboardSearchParams;
}

export default async function BriefPage({ searchParams }: BriefPageProps) {
  const query = readDashboardQuery(searchParams);
  redirect(buildDashboardHref("/", query));
}
