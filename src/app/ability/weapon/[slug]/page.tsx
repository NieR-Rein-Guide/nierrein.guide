import WeaponAbilityPage from "./WeaponAbilityPage";
import slug from "slugg";
import { notFound } from "next/navigation";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: slugParam } = await params;
  const queryFragments = slugParam.split("-");
  const ability_id = Number(queryFragments[queryFragments.length - 1]);

  if (!Number.isInteger(ability_id)) notFound();

  const ability = await cachedPrismaRead(
    "dump",
    "weapon_ability",
    "findFirst",
    {
      where: {
        ability_id,
      },
      orderBy: {
        ability_level: "desc",
      },
      take: 1,
    },
  );

  if (!ability) {
    notFound();
  }

  const [otherAbilitiesResult, tempAbilityLinks] = await Promise.all([
    cachedPrismaRead("dump", "weapon_ability", "findMany", {
      where: {
        name: ability.name,
        ability_id: {
          not: ability_id,
        },
        ability_level: 15,
      },
      orderBy: {
        description: "desc",
      },
      distinct: ["description"],
    }),
    cachedPrismaRead("dump", "weapon_ability", "findMany", {
      where: {
        description: ability.description,
        ability_level: 15,
      },
      include: {
        weapon_ability_link: {
          include: {
            weapon: {
              include: {
                weapon_ability_link: {
                  where: {
                    ability_level: 15,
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
                weapon_stat: {
                  take: 1,
                  orderBy: {
                    level: "desc",
                  },
                },
              },
            },
          },
        },
      },
    }),
  ]);

  const otherAbilities = otherAbilitiesResult.sort(
    (a, b) => b.description.length - a.description.length,
  );

  const abilityLinks = tempAbilityLinks
    .map((links) => links.weapon_ability_link)
    .flat();

  const props = JSON.parse(
    JSON.stringify({
      ability,
      abilityLinks,
      otherAbilities,
    }),
  );

  return <WeaponAbilityPage {...props} />;
}
