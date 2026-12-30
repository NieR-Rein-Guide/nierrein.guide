import CompanionsPage from "./CompanionsPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const companions = await cachedPrismaRead("dump", "companion", "findMany", {
    orderBy: {
      release_time: "desc",
    },
    include: {
      companion_ability_link: {
        where: {
          companion_level: 50,
        },
        include: {
          companion_ability: true,
        },
      },
      companion_skill_link: {
        where: {
          companion_level: 50,
        },
        include: {
          companion_skill: true,
        },
      },
      companion_stat: true,
    },
  });

  const skillsLookupData = await cachedPrismaRead(
    "dump",
    "companion_skill",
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

  const skillsLookup = skillsLookupData.reduce((acc, current) => {
    acc[current.name] = current.name;
    return acc;
  }, {});

  const abilitiesLookupData = await cachedPrismaRead(
    "dump",
    "companion_ability",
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

  const props = JSON.parse(
    JSON.stringify({
      companions,
      abilitiesLookup,
      skillsLookup,
    }),
  );

  return <CompanionsPage {...props} />;
}
