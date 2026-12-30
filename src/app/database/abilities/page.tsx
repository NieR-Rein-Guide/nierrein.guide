import AbilitiesPage from "./AbilitiesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const [weaponAbilities, costumeAbilities] = await Promise.all([
    cachedPrismaRead("dump", "weapon_ability", "findMany", {
      where: {
        ability_level: 15,
      },
      distinct: ["description"],
      orderBy: {
        name: "asc",
      },
    }),
    cachedPrismaRead("dump", "costume_ability", "findMany", {
      where: {
        ability_level: 4,
      },
      distinct: ["description"],
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  // Batch-fetch all links in 2 queries instead of N+1 per ability.
  const [allWeaponAbilityRows, allCostumeAbilityRows] = await Promise.all([
    cachedPrismaRead("dump", "weapon_ability", "findMany", {
      where: {
        ability_level: 15,
      },
      include: {
        weapon_ability_link: {
          include: {
            weapon: true,
          },
        },
      },
    }),
    cachedPrismaRead("dump", "costume_ability", "findMany", {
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
    }),
  ]);

  // Group weapon links by ability description
  const weaponLinksByDescription = new Map<string, any[]>();
  for (const row of allWeaponAbilityRows as any[]) {
    const links = row.weapon_ability_link ?? [];
    const list = weaponLinksByDescription.get(row.description) ?? [];
    list.push(...links);
    weaponLinksByDescription.set(row.description, list);
  }

  // Group costume links by ability description
  const costumeLinksByDescription = new Map<string, any[]>();
  for (const row of allCostumeAbilityRows as any[]) {
    const links = row.costume_ability_link ?? [];
    const list = costumeLinksByDescription.get(row.description) ?? [];
    list.push(...links);
    costumeLinksByDescription.set(row.description, list);
  }

  for (const ability of weaponAbilities as any[]) {
    ability["links"] = weaponLinksByDescription.get(ability.description) ?? [];
  }

  for (const ability of costumeAbilities as any[]) {
    ability["links"] = costumeLinksByDescription.get(ability.description) ?? [];
  }

  const props = JSON.parse(
    JSON.stringify({
      weaponAbilities,
      costumeAbilities,
    }),
  );

  return <AbilitiesPage {...props} />;
}
