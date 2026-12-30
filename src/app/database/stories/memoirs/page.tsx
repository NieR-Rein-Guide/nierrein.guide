import MemoirsStoriesPage from "./MemoirsStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";

export const instant = false;

export default async function Page() {
  const memoirs = await cachedPrismaRead("dump", "memoir", "findMany", {
    where: {
      lottery_id: 5,
      rarity: "SS_RARE",
    },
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
