import RodCharactersStoriesPage from "./RodCharactersStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Page({ searchParams }: PageProps) {
  const query = await searchParams;
  const characterId = Number(query.character);

  const characters = await cachedPrismaRead("dump", "character", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      characters: characters.filter(
        (character) => character.rod_stories.length > 0,
      ),
      initialCharacterId: Number.isInteger(characterId) ? characterId : null,
    }),
  );

  return <RodCharactersStoriesPage {...props} />;
}
