import prisma from "@libs/prisma";
import type { costumes_link } from "@generated/prisma-nrg/client";
import { cachedPrismaRead } from "@libs/cached-prisma";

const weaponSelect = {
  weapon_id: true,
  asset_id: true,
  evolution_group_id: true,
  evolution_order: true,
  weapon_type: true,
  rarity: true,
  attribute: true,
  is_ex_weapon: true,
  is_subjugation_weapon: true,
  is_rd_weapon: true,
  release_time: true,
  slug: true,
  name: true,
  image_path: true,
  weapon_stat: {
    orderBy: {
      level: "asc",
    },
    select: {
      weapon_id: true,
      level: true,
      atk: true,
      hp: true,
      vit: true,
      is_refined: true,
    },
  },
  weapon_ability_link: {
    where: {
      OR: [
        {
          slot_number: 4,
        },
        {
          ability_level: 15,
        },
      ],
    },
    orderBy: {
      slot_number: "asc",
    },
    select: {
      weapon_id: true,
      slot_number: true,
      ability_id: true,
      ability_level: true,
      is_awaken: true,
      weapon_ability: {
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
  weapon_skill_link: {
    where: {
      skill_level: 15,
    },
    orderBy: {
      slot_number: "asc",
    },
    select: {
      weapon_id: true,
      slot_number: true,
      skill_id: true,
      skill_level: true,
      weapon_skill: {
        select: {
          skill_id: true,
          skill_level: true,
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
} as const;

export default async function alterCostumeToAddWeapon(
  costume,
  link?: costumes_link | null,
  region?: "GLOBAL" | "JP",
) {
  const costumeLink =
    link === undefined
      ? await prisma.nrg.costumes_link.findUnique({
          where: {
            costume_id: costume.costume_id,
          },
        })
      : link;

  if (!costumeLink) {
    costume.weapon = null;
    return;
  }

  const weapon = await cachedPrismaRead("dump", "weapon", "findUnique", {
    where: {
      weapon_id: costumeLink.weapon_id,
    },
    select: weaponSelect,
  }, false, region);

  costume.weapon = weapon;
}

/**
 * Batch variant: attaches weapons to many costumes with 2 queries total
 * instead of 2 per costume. Mutates the costumes array in place.
 */
export async function batchAlterCostumesToAddWeapons(costumes: any[], region?: "GLOBAL" | "JP") {
  if (costumes.length === 0) return;

  const costumeIds = costumes.map((c) => c.costume_id);

  const links = await prisma.nrg.costumes_link.findMany({
    where: {
      costume_id: { in: costumeIds },
    },
  });

  const linkMap = new Map(links.map((l) => [l.costume_id, l]));
  const weaponIds = [...new Set(links.map((l) => l.weapon_id))];

  const weapons = weaponIds.length
    ? await cachedPrismaRead("dump", "weapon", "findMany", {
        where: {
          weapon_id: { in: weaponIds },
        },
        select: weaponSelect,
      }, false, region)
    : [];

  const weaponMap = new Map(weapons.map((w: any) => [w.weapon_id, w]));

  for (const costume of costumes) {
    const link = linkMap.get(costume.costume_id);
    costume.link = link ?? null;
    costume.weapon = link ? (weaponMap.get(link.weapon_id) ?? null) : null;
  }
}
