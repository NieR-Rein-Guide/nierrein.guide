import prisma from "@libs/prisma";
import { cachedPrismaRead } from "@libs/cached-prisma";

export default async function alterWeaponToAddCostume(weapon) {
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
    include: {
      character: true,
    },
  });

  weapon.costume = costume;
}

/**
 * Batch variant: attaches costumes to many weapons with 2 queries total
 * instead of 2 per weapon. Mutates the weapons array in place.
 */
export async function batchAlterWeaponsToAddCostumes(weapons: any[]) {
  if (weapons.length === 0) return;

  const weaponIds = weapons.map((w) => w.weapon_id);

  const links = await prisma.nrg.costumes_link.findMany({
    where: {
      weapon_id: { in: weaponIds },
    },
  });

  // A weapon can be linked to multiple costumes; findFirst takes the first.
  // Build a map keeping only the first link per weapon_id to match existing behavior.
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
        include: {
          character: true,
        },
      })
    : [];

  const costumeMap = new Map(costumes.map((c: any) => [c.costume_id, c]));

  for (const weapon of weapons) {
    const link = linkMap.get(weapon.weapon_id);
    weapon.costume = link ? (costumeMap.get(link.costume_id) ?? null) : null;
  }
}
