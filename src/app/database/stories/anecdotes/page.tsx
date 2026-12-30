import AnecdotesStoriesPage from "./AnecdotesStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const anecdotes = await cachedPrismaRead("dump", "card_story", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      anecdotes,
    }),
  );

  return <AnecdotesStoriesPage {...props} />;
}
