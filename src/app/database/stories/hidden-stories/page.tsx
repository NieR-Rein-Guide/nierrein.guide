import HiddenStoriesPage from "./HiddenStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const characters = await cachedPrismaRead("dump", "character", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      characters: characters.filter(
        (character) => character.hidden_stories.length > 0,
      ),
    }),
  );

  return <HiddenStoriesPage {...props} />;
}
