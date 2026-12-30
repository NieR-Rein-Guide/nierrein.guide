import ExCharactersStoriesPage from "./ExCharactersStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const characters = await cachedPrismaRead("dump", "character", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      characters: characters.filter(
        (character) => character.ex_stories.length > 0,
      ),
    }),
  );

  return <ExCharactersStoriesPage {...props} />;
}
