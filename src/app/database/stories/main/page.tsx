import MainStoryPage from "./MainStoryPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const main_quest_season = await cachedPrismaRead(
    "dump",
    "main_quest_season",
    "findMany",
    {
      orderBy: {
        order: "asc",
      },
      include: {
        main_quest_route: {
          include: {
            main_quest_chapter: true,
          },
        },
      },
    },
  );

  const props = JSON.parse(
    JSON.stringify({
      main_quest_season,
    }),
  );

  return <MainStoryPage {...props} />;
}
