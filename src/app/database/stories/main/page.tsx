import MainStoryPage from "./MainStoryPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function parseIndex(value: string | string[] | undefined): number | null {
  const parsed = Number(value);
  return Number.isInteger(parsed) ? parsed : null;
}

export default async function Page({ searchParams }: PageProps) {
  const query = await searchParams;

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
          orderBy: {
            order: "asc",
          },
          include: {
            main_quest_chapter: {
              orderBy: {
                order: "asc",
              },
            },
          },
        },
      },
    },
  );

  const props = JSON.parse(
    JSON.stringify({
      main_quest_season,
      initialSeasonIndex: parseIndex(query.season),
      initialRouteIndex: parseIndex(query.route),
      initialChapterIndex: parseIndex(query.chapter),
    }),
  );

  return <MainStoryPage {...props} />;
}
