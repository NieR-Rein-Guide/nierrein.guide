import CharactersPageRedesigned from "@components/characters/CharactersPageRedesigned";
import { getAllCostumes } from "@models/costume";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const [{ costumes, abilitiesLookup, charactersLookup }, characters] =
    await Promise.all([
      getAllCostumes({
        orderBy: {
          release_time: "desc",
        },
      }),
      cachedPrismaRead("dump", "character", "findMany", {
        orderBy: {
          character_id: "asc",
        },
      }),
    ]);
  const props = { costumes, abilitiesLookup, charactersLookup, characters };

  return <CharactersPageRedesigned {...props} />;
}
