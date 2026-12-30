import type { NextRequest } from "next/server";
import { cachedPrismaRead } from "@libs/cached-prisma";
import { getAllWeapons } from "@models/weapon";
import { resolveRegionFromRequest } from "@libs/region-request";

export async function GET(request: NextRequest) {
  const region = resolveRegionFromRequest(request);

  try {
    const [{ weapons, abilitiesLookup }, characters] = await Promise.all([
      getAllWeapons(region),
      cachedPrismaRead("dump", "character", "findMany", {
        select: {
          character_id: true,
          slug: true,
          name: true,
          image_path: true,
        },
        orderBy: {
          character_id: "asc",
        },
      }, false, region),
    ]);

    return Response.json(
      { weapons, abilitiesLookup, characters },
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
