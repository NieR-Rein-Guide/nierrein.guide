import { cachedPrismaRead } from "@libs/cached-prisma";
import type { NextRequest } from "next/server";
import { resolveRegionFromRequest } from "@libs/region-request";

export async function GET(request: NextRequest) {
  const region = resolveRegionFromRequest(request);
  try {
    const debris = await cachedPrismaRead("dump", "debris", "findMany", {
      orderBy: {
        release_time: "desc",
      },
      select: {
        debris_id: true,
        rarity: true,
        release_time: true,
        name: true,
        description_short: true,
        description_long: true,
        image_path_base: true,
        costume: {
          select: {
            costume_id: true,
            slug: true,
            title: true,
            image_path_base: true,
            rarity: true,
            weapon_type: true,
            is_ex_costume: true,
            character: {
              select: {
                character_id: true,
                slug: true,
                name: true,
              },
            },
          },
        },
        character: {
          select: {
            character_id: true,
            slug: true,
            name: true,
            image_path: true,
          },
        },
      },
    }, false, region);

    return Response.json(
      { debris },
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
