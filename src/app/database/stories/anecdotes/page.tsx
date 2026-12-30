import AnecdotesStoriesPage from "./AnecdotesStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Page({ searchParams }: PageProps) {
  const query = await searchParams;
  const anecdoteId = Number(query.anecdote);

  const anecdotes = await cachedPrismaRead("dump", "card_story", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      anecdotes,
      initialAnecdoteId: Number.isInteger(anecdoteId) ? anecdoteId : null,
    }),
  );

  return <AnecdotesStoriesPage {...props} />;
}
