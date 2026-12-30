import LoadoutBuilderPage from "./LoadoutBuilderPage";
import { getAllCostumes } from "@models/costume";
import { getAllWeapons } from "@models/weapon";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const [
    costumesData,
    weaponsData,
    companions,
    debris,
    memoirs,
    memoirsLookupData,
  ] = await Promise.all([
    getAllCostumes({
      orderBy: {
        release_time: "desc",
      },
    }),
    getAllWeapons(),
    cachedPrismaRead("dump", "companion", "findMany", {
      orderBy: {
        release_time: "asc",
      },
    }),
    cachedPrismaRead("dump", "debris", "findMany", {
      orderBy: {
        release_time: "asc",
      },
    }),
    cachedPrismaRead("dump", "memoir", "findMany", {
      orderBy: {
        series_id: "asc",
      },
      where: {
        lottery_id: 5,
        rarity: "SS_RARE",
      },
      include: {
        memoir_series: {
          select: {
            large_set_description: true,
            name: true,
          },
        },
      },
    }),
    cachedPrismaRead("dump", "memoir_series", "findMany", {
      orderBy: {
        memoir_series_id: "asc",
      },
      select: {
        name: true,
      },
    }),
  ]);

  const memoirsSetLookup = memoirsLookupData.reduce((acc, current) => {
    acc[current.name] = current.name;
    return acc;
  }, {});

  const props = JSON.parse(
    JSON.stringify({
      costumes: costumesData.costumes,
      weapons: weaponsData.weapons,
      companions,
      debris,
      memoirs,
      memoirsSetLookup,
      abilitiesLookup: costumesData.abilitiesLookup,
      charactersLookup: costumesData.charactersLookup,
      weaponsAbilitiesLookup: weaponsData.abilitiesLookup,
    }),
  );

  return <LoadoutBuilderPage {...props} />;
}
