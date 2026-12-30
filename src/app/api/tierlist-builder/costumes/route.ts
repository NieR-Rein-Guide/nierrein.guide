import { getAllCostumes } from "@models/costume";
import type { NextRequest } from "next/server";
import { resolveRegionFromRequest } from "@libs/region-request";

export async function GET(request: NextRequest) {
  const region = resolveRegionFromRequest(request);
  try {
    const { costumes } = await getAllCostumes({
      orderBy: { costume_id: "desc" },
      region,
    });

    return Response.json(
      { costumes },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
