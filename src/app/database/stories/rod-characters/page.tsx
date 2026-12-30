import RodCharactersStoriesPage from "./RodCharactersStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const characters = await cachedPrismaRead("dump", "character", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      characters: characters.filter(
        (character) => character.rod_stories.length > 0,
      ),
    }),
  );

  return <RodCharactersStoriesPage {...props} />;
}
