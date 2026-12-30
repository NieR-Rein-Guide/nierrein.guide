import MemoirsStoriesPage from "./MemoirsStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";

export const instant = false;

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Page({ searchParams }: PageProps) {
  const query = await searchParams;

  /**
   * Filters
   */

  const where = {
    lottery_id: 5,
    rarity: "SS_RARE",
  };

  if (query.memoir_series_id) {
    where["memoir_series"] = {};
    where["memoir_series"]["memoir_series_id"] = Number(query.memoir_series_id);
  }

  const memoirs = await cachedPrismaRead("dump", "memoir", "findMany", {
    where,
    orderBy: {
      release_time: "desc",
    },
    include: {
      memoir_series: true,
    },
  });

  const memoirsSeries = await cachedPrismaRead(
    "dump",
    "memoir_series",
    "findMany",
  );

  const props = JSON.parse(
    JSON.stringify({
      memoirs,
      memoirsSeries,
    }),
  );

  return <MemoirsStoriesPage {...props} />;
}
