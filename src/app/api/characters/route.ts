import { cachedPrismaRead } from "@libs/cached-prisma";
import type { NextRequest } from "next/server";
import { resolveRegionFromRequest } from "@libs/region-request";
import { batchAlterCostumesToAddWeapons } from "@utils/alterCostumeToAddWeapon";

export async function GET(request: NextRequest) {
  const region = resolveRegionFromRequest(request);
  try {
    const [costumes, abilitiesLookupData, charactersLookupData, characters] =
      await Promise.all([
        cachedPrismaRead("dump", "costume", "findMany", {
          orderBy: {
            release_time: "desc",
          },
          select: {
            costume_id: true,
            character_id: true,
            asset_id: true,
            emblem_id: true,
            debris_id: true,
            attribute: true,
            weapon_type: true,
            rarity: true,
            release_time: true,
            is_ex_costume: true,
            is_rd_costume: true,
            slug: true,
            title: true,
            description: true,
            image_path_base: true,
            character: {
              select: {
                character_id: true,
                slug: true,
                name: true,
                image_path: true,
                debris_id: true,
              },
            },
            costume_ability_link: {
              where: {
                OR: [
                  {
                    ability_level: 4,
                    AND: {
                      ability_slot: {
                        lte: 2,
                      },
                    },
                  },
                  {
                    ability_level: 1,
                    AND: {
                      ability_slot: {
                        equals: 3,
                      },
                    },
                  },
                ],
              },
              orderBy: {
                ability_slot: "asc",
              },
              select: {
                costume_id: true,
                ability_slot: true,
                ability_id: true,
                ability_level: true,
                is_awaken: true,
                costume_ability: {
                  select: {
                    ability_id: true,
                    ability_level: true,
                    name: true,
                    description: true,
                    image_path_base: true,
                    behaviour_types: true,
                  },
                },
              },
            },
            costume_skill_link: {
              where: {
                skill_level: 15,
              },
              select: {
                costume_id: true,
                skill_id: true,
                skill_level: true,
                costume_skill: {
                  select: {
                    skill_id: true,
                    skill_level: true,
                    gauge_rise_speed: true,
                    cooldown_time: true,
                    name: true,
                    description: true,
                    short_description: true,
                    image_path: true,
                    act_type: true,
                    behaviour_types: true,
                  },
                },
              },
            },
            costume_stat: {
              orderBy: {
                awakening_step: "asc",
              },
              select: {
                costume_id: true,
                level: true,
                awakening_step: true,
                agi: true,
                atk: true,
                crit_atk: true,
                crit_rate: true,
                eva_rate: true,
                hp: true,
                vit: true,
              },
            },
          },
        }, false, region),
        cachedPrismaRead("dump", "costume_ability", "findMany", {
          orderBy: {
            name: "asc",
          },
          select: {
            name: true,
          },
          distinct: ["name"],
        }, false, region),
        cachedPrismaRead("dump", "character", "findMany", {
          select: {
            name: true,
          },
          orderBy: {
            name: "asc",
          },
        }, false, region),
        cachedPrismaRead("dump", "character", "findMany", {
          select: {
            character_id: true,
            slug: true,
            name: true,
            image_path: true,
            debris_id: true,
          },
          orderBy: {
            character_id: "asc",
          },
        }, false, region),
      ]);

    await batchAlterCostumesToAddWeapons(costumes);

    const abilitiesLookup = abilitiesLookupData.reduce((acc, current) => {
      acc[current.name] = current.name;
      return acc;
    }, {});

    const charactersLookup = charactersLookupData.reduce((acc, current) => {
      acc[current.name] = current.name;
      return acc;
    }, {});

    return Response.json(
      { costumes, abilitiesLookup, charactersLookup, characters },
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
