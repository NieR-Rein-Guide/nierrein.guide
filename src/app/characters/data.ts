import slug from "slugg";
import { notFound } from "next/navigation";
import { batchAlterCostumesToAddWeapons } from "@utils/alterCostumeToAddWeapon";
import { batchAlterCostumesToAddSources } from "@utils/alterCostumeToAddSources";
import { cachedPrismaRead } from "@libs/cached-prisma";

export async function getCharacterPageData(
  characterSlug: string,
  costumeSlug?: string,
) {
  const currentCharacter = await cachedPrismaRead(
    "dump",
    "character",
    "findFirst",
    {
      where: {
        slug: slug(characterSlug),
      },
    },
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

  const costumeIds = selectedCostumes.map((c) => c.costume_id);

  // Batch-fetch all per-costume data in parallel instead of N+1 loops.
  const [allAbilitiesLinks, allSkillsLinks, allStatsRows, allTierlistItems] =
    await Promise.all([
      cachedPrismaRead("dump", "costume_ability_link", "findMany", {
        where: {
          costume_id: { in: costumeIds },
        },
        include: {
          costume_ability: true,
        },
        orderBy: {
          ability_level: "asc",
        },
      }),
      cachedPrismaRead("dump", "costume_skill_link", "findMany", {
        where: {
          costume_id: { in: costumeIds },
        },
        include: {
          costume_skill: true,
        },
        orderBy: {
          skill_level: "asc",
        },
      }),
      cachedPrismaRead("dump", "costume_stat", "findMany", {
        where: {
          costume_id: { in: costumeIds },
        },
      }),
      cachedPrismaRead("nrg", "tiers_items", "findMany", {
        where: {
          item_id: { in: costumeIds },
        },
        include: {
          tiers: {
            include: {
              tierslists: true,
            },
          },
        },
      }),
    ]);

  // Group by costume_id for O(1) lookup
  const abilitiesByCostume = new Map<number, any[]>();
  for (const link of allAbilitiesLinks as any[]) {
    const list = abilitiesByCostume.get(link.costume_id) ?? [];
    list.push(link);
    abilitiesByCostume.set(link.costume_id, list);
  }

  const skillsByCostume = new Map<number, any[]>();
  for (const link of allSkillsLinks as any[]) {
    const list = skillsByCostume.get(link.costume_id) ?? [];
    list.push(link);
    skillsByCostume.set(link.costume_id, list);
  }

  const statsByCostume = new Map<number, any[]>();
  for (const stat of allStatsRows as any[]) {
    const list = statsByCostume.get(stat.costume_id) ?? [];
    list.push(stat);
    statsByCostume.set(stat.costume_id, list);
  }

  const tierlistItemsByCostume = new Map<number, any[]>();
  for (const item of allTierlistItems as any[]) {
    const list = tierlistItemsByCostume.get(item.item_id) ?? [];
    list.push(item);
    tierlistItemsByCostume.set(item.item_id, list);
  }

  const stats: Record<number, any[]> = {};
  const abilities: Record<number, any[]> = {};
  const skills: Record<number, any[]> = {};

  for (const costume of selectedCostumes) {
    const cid = costume.costume_id;

    const costumeAbilities = abilitiesByCostume.get(cid) ?? [];
    abilities[cid] = Object.values(groupByKey(costumeAbilities, "ability_id"));
    skills[cid] = skillsByCostume.get(cid) ?? [];
    stats[cid] = (statsByCostume.get(cid) ?? []).sort(
      (a, b) => a.level - b.level,
    );
    costume.tierlistsItems = tierlistItemsByCostume.get(cid) ?? [];
  }

  // Batch-attach weapons, links, and sources (2 DB queries + 1 Strapi query total)
  await batchAlterCostumesToAddWeapons(selectedCostumes);
  await batchAlterCostumesToAddSources(selectedCostumes);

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
