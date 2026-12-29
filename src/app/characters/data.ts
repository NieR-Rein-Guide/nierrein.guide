import slug from "slugg";
import { notFound } from "next/navigation";
import prisma from "@libs/prisma";
import alterCostumeToAddWeapon from "@utils/alterCostumeToAddWeapon";
import alterCostumeToAddSources from "@utils/alterCostumeToAddSources";
import { cachedPrismaRead } from "@libs/cached-prisma";

export async function getCharacterPageData(
  characterSlug: string,
  costumeSlug?: string,
) {
  const characters = await cachedPrismaRead("dump", "character", "findMany", {
    orderBy: {
      character_id: "asc",
    },
  });
  const currentCharacter = characters.find(
    (character) => character.slug === slug(characterSlug),
  );

  if (!currentCharacter) notFound();

  const [selectedCostumes, rankBonus] = await Promise.all([
    cachedPrismaRead("dump", "costume", "findMany", {
      orderBy: {
        costume_id: "asc",
      },
      where: {
        character_id: currentCharacter.character_id,
      },
      include: {
        character: {
          include: {
            debris: true,
          },
        },
        emblem: true,
        debris: true,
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
        costume_karma_slot: true,
      },
    }),
    cachedPrismaRead("dump", "character_rank_bonus", "findMany", {
      where: {
        character_id: currentCharacter.character_id,
      },
      orderBy: {
        rank_bonus_level: "asc",
      },
    }),
  ]);

  if (selectedCostumes.length === 0) notFound();

  let selectedCostume = selectedCostumes.find(
    (costume) => costume.slug === slug(costumeSlug),
  );
  if (costumeSlug && !selectedCostume) notFound();
  if (!selectedCostume) selectedCostume = selectedCostumes[0];

  const stats = {};
  const abilities = {};
  const skills = {};

  for (const costume of selectedCostumes) {
    const allAbilities = await cachedPrismaRead(
      "dump",
      "costume_ability_link",
      "findMany",
      {
        where: {
          costume_id: costume.costume_id,
        },
        include: {
          costume_ability: true,
        },
        orderBy: {
          ability_level: "asc",
        },
      },
    );
    const allSkills = await cachedPrismaRead(
      "dump",
      "costume_skill_link",
      "findMany",
      {
        where: {
          costume_id: costume.costume_id,
        },
        include: {
          costume_skill: true,
        },
        orderBy: {
          skill_level: "asc",
        },
      },
    );
    const allStats = await cachedPrismaRead(
      "dump",
      "costume_stat",
      "findMany",
      {
        where: {
          costume_id: costume.costume_id,
        },
      },
    );

    abilities[costume.costume_id] = Object.values(
      groupByKey(allAbilities, "ability_id"),
    );
    skills[costume.costume_id] = allSkills;
    stats[costume.costume_id] = allStats.sort((a, b) => a.level - b.level);

    const link = await prisma.nrg.costumes_link.findUnique({
      where: {
        costume_id: costume.costume_id,
      },
    });
    costume.link = link || {};

    await Promise.all([
      alterCostumeToAddWeapon(costume, link),
      alterCostumeToAddSources(costume, link),
    ]);

    costume.tierlistsItems = await cachedPrismaRead(
      "nrg",
      "tiers_items",
      "findMany",
      {
        where: {
          item_id: costume.costume_id,
        },
        include: {
          tiers: {
            include: {
              tierslists: true,
            },
          },
        },
      },
    );
  }

  return JSON.parse(
    JSON.stringify({
      currentCharacter,
      selectedCostume,
      costumes: selectedCostumes,
      abilities,
      skills,
      stats,
      rankBonus,
    }),
  );
}

export async function getCharacterStaticParams() {
  const characters = await cachedPrismaRead("dump", "character", "findMany", {
    select: {
      slug: true,
    },
  });

  return characters.map((character) => ({ character: character.slug }));
}

export async function getCostumeStaticParams() {
  const costumes = await cachedPrismaRead("dump", "costume", "findMany", {
    select: {
      title: true,
      slug: true,
      character: {
        select: {
          slug: true,
        },
      },
    },
  });

  return costumes
    .filter((costume) => costume.title)
    .map((costume) => ({
      character: costume.character.slug,
      costume: costume.slug,
    }));
}

function groupByKey(list, key) {
  return list.reduce(
    (hash, obj) => ({
      ...hash,
      [obj[key]]: (hash[obj[key]] || []).concat(obj),
    }),
    {},
  );
}
