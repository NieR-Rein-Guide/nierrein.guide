import { cachedPrismaRead } from "@libs/cached-prisma";
import type { NextRequest } from "next/server";
import { resolveRegionFromRequest } from "@libs/region-request";
import { getAllCostumes } from "@models/costume";
import { getAllWeapons } from "@models/weapon";

export async function GET(request: NextRequest) {
  const region = resolveRegionFromRequest(request);
  try {
    const [
      costumesData,
      weaponsData,
      companions,
      debris,
      memoirs,
      memoirsLookupData,
    ] = await Promise.all([
      getAllCostumes({
        orderBy: {
          release_time: "desc",
        },
        region,
      }),
      getAllWeapons(region),
      cachedPrismaRead("dump", "companion", "findMany", {
        orderBy: {
          release_time: "asc",
        },
        select: {
          companion_id: true,
          attribute: true,
          type: true,
          release_time: true,
          name: true,
          story: true,
          image_path_base: true,
        },
      }, false, region),
      cachedPrismaRead("dump", "debris", "findMany", {
        orderBy: {
          release_time: "asc",
        },
        select: {
          debris_id: true,
          rarity: true,
          release_time: true,
          name: true,
          description_short: true,
          description_long: true,
          image_path_base: true,
        },
      }, false, region),
      cachedPrismaRead("dump", "memoir", "findMany", {
        orderBy: {
          series_id: "asc",
        },
        where: {
          lottery_id: 5,
          rarity: "SS_RARE",
        },
        select: {
          memoir_id: true,
          lottery_id: true,
          series_id: true,
          rarity: true,
          release_time: true,
          name: true,
          story: true,
          image_path_base: true,
          is_variation_memoir: true,
          memoir_series: {
            select: {
              large_set_description: true,
              name: true,
            },
          },
        },
      }, false, region),
      cachedPrismaRead("dump", "memoir_series", "findMany", {
        orderBy: {
          memoir_series_id: "asc",
        },
        select: {
          name: true,
        },
      }, false, region),
    ]);

    const memoirsSetLookup = memoirsLookupData.reduce((acc, current) => {
      acc[current.name] = current.name;
      return acc;
    }, {});

    return Response.json(
      {
        costumes: costumesData.costumes,
        weapons: weaponsData.weapons,
        companions,
        debris,
        memoirs,
        memoirsSetLookup,
        abilitiesLookup: costumesData.abilitiesLookup,
        charactersLookup: costumesData.charactersLookup,
        weaponsAbilitiesLookup: weaponsData.abilitiesLookup,
      },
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
