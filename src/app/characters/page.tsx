import CharactersPageRedesigned from "@components/characters/CharactersPageRedesigned";
import { getAllCostumes } from "@models/costume";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const { costumes, abilitiesLookup, charactersLookup } = await getAllCostumes({
    orderBy: {
      release_time: "desc",
    },
  });
  const characters = await cachedPrismaRead("dump", "character", "findMany", {
    orderBy: {
      character_id: "asc",
    },
  });
  const props = JSON.parse(
    JSON.stringify({
      costumes,
      abilitiesLookup,
      charactersLookup,
      characters,
    }),
  );

  return <CharactersPageRedesigned {...props} />;
}
