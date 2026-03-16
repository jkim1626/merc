import { NextResponse } from "next/server";

import { buildLiveInsightDetailResponse } from "@/lib/live/insight";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: { id: string } },
) {
  const { searchParams } = new URL(request.url);
  const params = context.params;

  try {
    const response = await buildLiveInsightDetailResponse({
      window: searchParams.get("window"),
      asOf: searchParams.get("asOf"),
      id: params.id,
    });

    if (!response) {
      return NextResponse.json({ error: `Insight not found: ${params.id}` }, { status: 404 });
    }

    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : `Failed to build insight response for ${params.id}.`;

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
