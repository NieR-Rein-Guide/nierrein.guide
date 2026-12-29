import prisma from "@libs/prisma";
import type { costumes_link } from "@generated/prisma-nrg/client";
import { cachedPrismaRead } from "@libs/cached-prisma";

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
    include: {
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
    },
  });

  costume.weapon = weapon;
}
