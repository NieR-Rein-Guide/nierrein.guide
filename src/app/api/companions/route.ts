import { cachedPrismaRead } from "@libs/cached-prisma";
import type { NextRequest } from "next/server";
import { resolveRegionFromRequest } from "@libs/region-request";

export async function GET(request: NextRequest) {
  const region = resolveRegionFromRequest(request);
  try {
    const [companions, skillsLookupData, abilitiesLookupData] = await Promise.all([
      cachedPrismaRead("dump", "companion", "findMany", {
        orderBy: {
          release_time: "desc",
        },
        include: {
          companion_ability_link: {
            where: {
              companion_level: 50,
            },
            include: {
              companion_ability: true,
            },
          },
          companion_skill_link: {
            where: {
              companion_level: 50,
            },
            include: {
              companion_skill: true,
            },
          },
          companion_stat: true,
        },
      }, false, region),
      cachedPrismaRead("dump", "companion_skill", "findMany", {
        orderBy: {
          name: "asc",
        },
        select: {
          name: true,
        },
        distinct: ["name"],
      }, false, region),
      cachedPrismaRead("dump", "companion_ability", "findMany", {
        orderBy: {
          name: "asc",
        },
        select: {
          name: true,
        },
        distinct: ["name"],
      }, false, region),
    ]);

    const skillsLookup = skillsLookupData.reduce((acc, current) => {
      acc[current.name] = current.name;
      return acc;
    }, {});

    const abilitiesLookup = abilitiesLookupData.reduce((acc, current) => {
      acc[current.name] = current.name;
      return acc;
    }, {});

    return Response.json(
      { companions, abilitiesLookup, skillsLookup },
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
