import { NextResponse } from "next/server";

import { buildBriefSignalBundle } from "@/lib/brief/signals";
import { synthesizeRecommendedActions } from "@/lib/brief/recommendations";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const bundle = await buildBriefSignalBundle({
      window: searchParams.get("window"),
      asOf: searchParams.get("asOf"),
    });
    const { actions } = await synthesizeRecommendedActions(bundle);

    return NextResponse.json({
      meta: bundle.meta,
      companyHealth: bundle.companyHealth,
      whatChanged: bundle.whatChanged,
      recommendedActions: actions,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to build brief response.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
