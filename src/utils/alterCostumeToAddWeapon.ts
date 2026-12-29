import prisma from "@libs/prisma";
import type { costumes_link } from "@generated/prisma-nrg/client";
import { cachedPrismaRead } from "@libs/cached-prisma";

const weaponInclude = {
  weapon_stat: {
    orderBy: {
      level: "asc",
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
    include: {
      weapon_ability: true,
    },
  },
  weapon_skill_link: {
    where: {
      skill_level: 15,
    },
    orderBy: {
      slot_number: "asc",
    },
    include: {
      weapon_skill: true,
    },
  },
} as const;

export default async function alterCostumeToAddWeapon(
  costume,
  link?: costumes_link | null,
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
    include: weaponInclude,
  });

  costume.weapon = weapon;
}

/**
 * Batch variant: attaches weapons to many costumes with 2 queries total
 * instead of 2 per costume. Mutates the costumes array in place.
 */
export async function batchAlterCostumesToAddWeapons(costumes: any[]) {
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
        include: weaponInclude,
      })
    : [];

  const weaponMap = new Map(weapons.map((w: any) => [w.weapon_id, w]));

  for (const costume of costumes) {
    const link = linkMap.get(costume.costume_id);
    costume.link = link ?? null;
    costume.weapon = link ? (weaponMap.get(link.weapon_id) ?? null) : null;
  }
}
