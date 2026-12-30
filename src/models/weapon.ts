import { batchAlterWeaponsToAddCostumes } from "@utils/alterWeaponToAddCostume";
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

export async function getAllWeapons(region?: "GLOBAL" | "JP") {
  const weapons = await cachedPrismaRead("dump", "weapon", "findMany", {
    orderBy: {
      release_time: "desc",
    },
    where: {
      evolution_order: 2,
      is_ex_weapon: false,
    },
    distinct: "evolution_group_id",
    select: weaponSelect,
  }, false, region);

  const exWeapons = await cachedPrismaRead("dump", "weapon", "findMany", {
    orderBy: {
      release_time: "desc",
    },
    where: {
      evolution_order: {
        gt: 10,
      },
      is_ex_weapon: true,
    },
    distinct: "evolution_group_id",
    select: weaponSelect,
  }, false, region);

  const allWeapons = [...weapons, ...exWeapons];
  allWeapons.sort(
    // @ts-expect-error date sorting.
    (a, b) => new Date(b.release_time) - new Date(a.release_time),
  );

  await batchAlterWeaponsToAddCostumes(allWeapons, region);

  const abilitiesLookupData = await cachedPrismaRead(
    "dump",
    "weapon_ability",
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
    false,
    region,
  );

  const abilitiesLookup = abilitiesLookupData.reduce((acc, current) => {
    acc[current.name] = current.name;
    return acc;
  }, {});

  return {
    weapons: allWeapons,
    abilitiesLookup,
  };
}
