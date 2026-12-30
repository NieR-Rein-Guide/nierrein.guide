import { cachedPrismaRead } from "@libs/cached-prisma";
import type { NextRequest } from "next/server";
import { resolveRegionFromRequest } from "@libs/region-request";
import { getCachedCurrentDate } from "@libs/cached-date";

export async function GET(request: NextRequest) {
  const region = resolveRegionFromRequest(request);
  try {
    const currentDate = await getCachedCurrentDate();
    const [emblems, characters] = await Promise.all([
      cachedPrismaRead("dump", "emblem", "findMany", {
        select: {
          emblem_id: true,
          name: true,
          main_message: true,
          small_messages: true,
          image_path: true,
          costume: {
            where: {
              release_time: {
                lt: currentDate,
              },
            },
            select: {
              costume_id: true,
              character_id: true,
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
        },
        orderBy: {
          emblem_id: "asc",
        },
      }, false, region),
      cachedPrismaRead("dump", "character", "findMany", {
        select: {
          character_id: true,
          slug: true,
          name: true,
          image_path: true,
          costume: {
            where: {
              rarity: "RARE",
            },
            select: {
              costume_id: true,
              image_path_base: true,
            },
          },
        },
      }, false, region),
    ]);

    const filteredCharacters = characters.filter(
      (character) => character.costume.length > 0,
    );

    return Response.json(
      { emblems, characters: filteredCharacters },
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
