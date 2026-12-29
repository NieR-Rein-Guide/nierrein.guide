import AbilitiesPage from "./AbilitiesPage";
import type {
  costume_ability,
  weapon_ability,
} from "@generated/prisma-dump/client";
import { cachedPrismaRead } from "@libs/cached-prisma";

export default async function Page() {
  const weaponAbilities = await cachedPrismaRead(
    "dump",
    "weapon_ability",
    "findMany",
    {
      where: {
        ability_level: 15,
      },
      distinct: ["description"],
      orderBy: {
        name: "asc",
      },
    },
  );

  for (const ability of weaponAbilities) {
    const links = await getWeaponsLinks(ability);
    ability["links"] = links;
  }

  const costumeAbilities = await cachedPrismaRead(
    "dump",
    "costume_ability",
    "findMany",
    {
      where: {
        ability_level: 4,
      },
      distinct: ["description"],
      orderBy: {
        name: "asc",
      },
    },
  );

  for (const ability of costumeAbilities) {
    const links = await getCostumesLinks(ability);
    ability["links"] = links;
  }

  const props = JSON.parse(
    JSON.stringify({
      weaponAbilities,
      costumeAbilities,
    }),
  );

  return <AbilitiesPage {...props} />;
}

async function getWeaponsLinks(ability: weapon_ability) {
  const tempAbilityLinks = await cachedPrismaRead(
    "dump",
    "weapon_ability",
    "findMany",
    {
      where: {
        description: ability.description,
        ability_level: 15,
      },
      include: {
        weapon_ability_link: {
          include: {
            weapon: true,
          },
        },
      },
    },
  );

  const abilityLinks = tempAbilityLinks
    .map((links) => links.weapon_ability_link)
    .flat();

  return abilityLinks;
}

async function getCostumesLinks(ability: costume_ability) {
  const tempAbilityLinks = await cachedPrismaRead(
    "dump",
    "costume_ability",
    "findMany",
    {
      where: {
        description: ability.description,
      },
      include: {
        costume_ability_link: {
          include: {
            costume: {
              include: {
                character: true,
              },
            },
          },
        },
      },
    },
  );

  const abilityLinks = tempAbilityLinks
    .map((links) => links.costume_ability_link)
    .flat();

  return abilityLinks;
}
