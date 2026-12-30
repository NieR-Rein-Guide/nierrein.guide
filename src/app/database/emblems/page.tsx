import EmblemsPage from "./EmblemsPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
import { getCachedCurrentDate } from "@libs/cached-date";
export const instant = false;

export default async function Page() {
  const currentDate = await getCachedCurrentDate();
  const emblems = await cachedPrismaRead("dump", "emblem", "findMany", {
    include: {
      costume: {
        where: {
          release_time: {
            lt: currentDate,
          },
        },
        include: {
          character: true,
        },
      },
    },
    orderBy: {
      emblem_id: "asc",
    },
  });

  const characters = await cachedPrismaRead("dump", "character", "findMany", {
    include: {
      costume: {
        where: {
          rarity: "RARE",
        },
      },
    },
  });

  const filteredCharacters = characters.filter(
    (character) => character.costume.length > 0,
  );

  const props = JSON.parse(
    JSON.stringify({
      emblems,
      characters: filteredCharacters,
    }),
  );

  return <EmblemsPage {...props} />;
}
