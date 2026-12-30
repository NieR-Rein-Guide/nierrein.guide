import { cachedPrismaRead } from "@libs/cached-prisma";
import type { NextRequest } from "next/server";
import { resolveRegionFromRequest } from "@libs/region-request";

export async function GET(request: NextRequest) {
  const region = resolveRegionFromRequest(request);
  try {
    const [weaponAbilities, costumeAbilities] = await Promise.all([
      cachedPrismaRead("dump", "weapon_ability", "findMany", {
        where: {
          ability_level: 15,
        },
        distinct: ["description"],
        orderBy: {
          name: "asc",
        },
        select: {
          ability_id: true,
          name: true,
          description: true,
          image_path_base: true,
          behaviour_types: true,
        },
      }, false, region),
      cachedPrismaRead("dump", "costume_ability", "findMany", {
        where: {
          ability_level: 4,
        },
        distinct: ["description"],
        orderBy: {
          name: "asc",
        },
        select: {
          ability_id: true,
          name: true,
          description: true,
          image_path_base: true,
          behaviour_types: true,
        },
      }, false, region),
    ]);

    // Batch-fetch all links with ONLY the fields the client needs.
    // Using select instead of include dramatically reduces payload size.
    const [allWeaponAbilityRows, allCostumeAbilityRows] = await Promise.all([
      cachedPrismaRead("dump", "weapon_ability", "findMany", {
        where: {
          ability_level: 15,
        },
        select: {
          description: true,
          weapon_ability_link: {
            select: {
              weapon: {
                select: {
                  slug: true,
                  name: true,
                  weapon_type: true,
                  attribute: true,
                  rarity: true,
                  image_path: true,
                  is_ex_weapon: true,
                  evolution_order: true,
                },
              },
            },
          },
        },
      }, false, region),
      cachedPrismaRead("dump", "costume_ability", "findMany", {
        select: {
          description: true,
          costume_ability_link: {
            select: {
              costume: {
                select: {
                  slug: true,
                  title: true,
                  weapon_type: true,
                  rarity: true,
                  image_path_base: true,
                  character: {
                    select: {
                      slug: true,
                    },
                  },
                },
              },
            },
          },
        },
      }, false, region),
    ]);

    // Group weapon links by ability description
    const weaponLinksByDescription = new Map<string, any[]>();
    for (const row of allWeaponAbilityRows as any[]) {
      const links = row.weapon_ability_link ?? [];
      const list = weaponLinksByDescription.get(row.description) ?? [];
      list.push(...links);
      weaponLinksByDescription.set(row.description, list);
    }

    // Group costume links by ability description
    const costumeLinksByDescription = new Map<string, any[]>();
    for (const row of allCostumeAbilityRows as any[]) {
      const links = row.costume_ability_link ?? [];
      const list = costumeLinksByDescription.get(row.description) ?? [];
      list.push(...links);
      costumeLinksByDescription.set(row.description, list);
    }

    for (const ability of weaponAbilities as any[]) {
      ability["links"] = weaponLinksByDescription.get(ability.description) ?? [];
    }

    for (const ability of costumeAbilities as any[]) {
      ability["links"] = costumeLinksByDescription.get(ability.description) ?? [];
    }

    return Response.json(
      { weaponAbilities, costumeAbilities },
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
