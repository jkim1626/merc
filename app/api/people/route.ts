import { NextResponse } from "next/server";

import { buildLivePeopleResponse } from "@/lib/live/people";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const response = await buildLivePeopleResponse({
      window: searchParams.get("window"),
      asOf: searchParams.get("asOf"),
    });

    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to build people response.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
