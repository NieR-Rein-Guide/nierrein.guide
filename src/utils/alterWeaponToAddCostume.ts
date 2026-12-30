import prisma from "@libs/prisma";
import { cachedPrismaRead } from "@libs/cached-prisma";

const costumeSelect = {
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
} as const;

export default async function alterWeaponToAddCostume(weapon, region?: "GLOBAL" | "JP") {
  const link = await prisma.nrg.costumes_link.findFirst({
    where: {
      weapon_id: weapon.weapon_id,
    },
  });

  if (!link) {
    weapon.costume = null;
    return;
  }

  const costume = await cachedPrismaRead("dump", "costume", "findUnique", {
    where: {
      costume_id: link.costume_id,
    },
    select: costumeSelect,
  }, false, region);

  weapon.costume = costume;
}

/**
 * Batch variant: attaches costumes to many weapons with 2 queries total
 * instead of 2 per weapon. Mutates the weapons array in place.
 */
export async function batchAlterWeaponsToAddCostumes(weapons: any[], region?: "GLOBAL" | "JP") {
  if (weapons.length === 0) return;

  const weaponIds = weapons.map((w) => w.weapon_id);

  const links = await prisma.nrg.costumes_link.findMany({
    where: {
      weapon_id: { in: weaponIds },
    },
  });

  const linkMap = new Map<number, (typeof links)[number]>();
  for (const link of links) {
    if (!linkMap.has(link.weapon_id)) {
      linkMap.set(link.weapon_id, link);
    }
  }

  const costumeIds = [...new Set(links.map((l) => l.costume_id))];

  const costumes = costumeIds.length
    ? await cachedPrismaRead("dump", "costume", "findMany", {
        where: {
          costume_id: { in: costumeIds },
        },
        select: costumeSelect,
      }, false, region)
    : [];

  const costumeMap = new Map(costumes.map((c: any) => [c.costume_id, c]));

  for (const weapon of weapons) {
    const link = linkMap.get(weapon.weapon_id);
    weapon.costume = link ? (costumeMap.get(link.costume_id) ?? null) : null;
  }
}
