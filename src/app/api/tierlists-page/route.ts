import type { NextRequest } from "next/server";
import { resolveRegionFromRequest } from "@libs/region-request";
import { getTierlistsPageData } from "../../tierlists/data";

export async function GET(request: NextRequest) {
  const region = resolveRegionFromRequest(request);
  const searchParams = request.nextUrl.searchParams;

  try {
    const data = await getTierlistsPageData(
      {
        attribute: searchParams.get("attribute") ?? undefined,
        type: searchParams.get("type") ?? undefined,
        from: searchParams.get("from") ?? undefined,
        sortBy: searchParams.get("sortBy") ?? undefined,
      },
      region,
    );

    return Response.json(data, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    );
  }
}
