import CostumeAbilityPage from "./CostumeAbilityPage";
import slug from "slugg";
import { notFound } from "next/navigation";
import { cachedPrismaRead } from "@libs/cached-prisma";

export async function generateStaticParams() {
  const abilities = await cachedPrismaRead(
    "dump",
    "costume_ability",
    "findMany",
    {
      where: {
        ability_level: 4,
      },
      select: {
        ability_id: true,
        name: true,
      },
    },
  );

  const params = abilities.map((ability) => ({
    slug: `${slug(ability.name)}-${ability.ability_id.toString()}`,
  }));

  return params.length ? params : [{ slug: "__placeholder__" }];
}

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
    "costume_ability",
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
    cachedPrismaRead("dump", "costume_ability", "findMany", {
      where: {
        name: ability.name,
        ability_id: {
          not: ability_id,
        },
        ability_level: 4,
      },
      orderBy: {
        description: "desc",
      },
      distinct: ["description"],
    }),
    cachedPrismaRead("dump", "costume_ability", "findMany", {
      where: {
        description: ability.description,
      },
      include: {
        costume_ability_link: {
          include: {
            costume: {
              include: {
                character: true,
                costume_ability_link: {
                  where: {
                    ability_level: 4,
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
    .map((links) => links.costume_ability_link)
    .flat();

  const props = JSON.parse(
    JSON.stringify({
      ability,
      abilityLinks,
      otherAbilities,
    }),
  );

  return <CostumeAbilityPage {...props} />;
}
