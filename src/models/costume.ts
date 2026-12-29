import prisma from "@libs/prisma";
import alterCostumeToAddWeapon from "@utils/alterCostumeToAddWeapon";
import { cachedPrismaRead } from "@libs/cached-prisma";

export async function getAllCostumes({
  orderBy = {
    release_time: "desc",
  },
}: {
  orderBy?;
}) {
  const costumes = await cachedPrismaRead("dump", "costume", "findMany", {
    orderBy,
    include: {
      character: true,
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
        include: {
          costume_ability: true,
        },
      },
      costume_skill_link: {
        where: {
          skill_level: 15,
        },
        include: {
          costume_skill: true,
        },
      },
      costume_stat: {
        orderBy: {
          awakening_step: "asc",
        },
      },
      debris: true,
    },
  });

  for (const costume of costumes) {
    const link = await prisma.nrg.costumes_link.findUnique({
      where: {
        costume_id: costume.costume_id,
      },
    });

    costume.link = link;
    await alterCostumeToAddWeapon(costume, link);
  }

  const abilitiesLookupData = await cachedPrismaRead(
    "dump",
    "costume_ability",
    "findMany",
    {
      orderBy: {
        name: "asc",
      },
      select: {
        name: true,
      },
      distinct: ["name"],
    },
  );

  const abilitiesLookup = abilitiesLookupData.reduce((acc, current) => {
    acc[current.name] = current.name;
    return acc;
  }, {});

  const charactersLookupData = await cachedPrismaRead(
    "dump",
    "character",
    "findMany",
    {
      select: {
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    },
  );

  const charactersLookup = charactersLookupData.reduce((acc, current) => {
    acc[current.name] = current.name;
    return acc;
  }, {});

  return {
    costumes,
    abilitiesLookup,
    charactersLookup,
  };
}

export async function getCostume(costumeId: number) {
  const costume = await cachedPrismaRead("dump", "costume", "findUnique", {
    where: {
      costume_id: costumeId,
    },
    include: {
      character: true,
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
        include: {
          costume_ability: true,
        },
      },
      costume_skill_link: {
        where: {
          skill_level: 15,
        },
        include: {
          costume_skill: true,
        },
      },
      costume_stat: {
        orderBy: {
          level: "asc",
        },
      },
    },
  });

  return {
    costume,
  };
}
