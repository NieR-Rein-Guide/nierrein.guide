import CostumesStoriesPage from "./CostumesStoriesPage";
import { sub } from "date-fns";
import { cachedPrismaRead } from "@libs/cached-prisma";
import { getCachedCurrentDate } from "@libs/cached-date";

export const instant = false;

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Page({ searchParams }: PageProps) {
  const query = await searchParams;
  const defaultFromDate = sub(await getCachedCurrentDate(), { months: 3 });
  const where = {};

  if (Object.keys(query).length === 0) {
    where["release_time"] = {};
    where["release_time"]["gte"] = defaultFromDate;
  }

  /**
   * Filters
   */
  if (query.from && !query.character) {
    where["release_time"] = {};
    where["release_time"]["gte"] = query.from;
  }

  if (query.costume) {
    if (query.costume !== "all") {
      where["slug"] = query.costume;
    }
  }

  if (query.character) {
    where["character"] = {};
    where["character"]["slug"] = query.character;
  }

  const costumes = await cachedPrismaRead("dump", "costume", "findMany", {
    where,
    orderBy: {
      release_time: "desc",
    },
    include: {
      character: true,
    },
  });

  /**
   * Select autocomplete
   */

  const [selectCostumes, selectCharacters] = await Promise.all([
    cachedPrismaRead("dump", "costume", "findMany", {
      orderBy: {
        costume_id: "asc",
      },
      include: {
        character: true,
      },
    }),
    cachedPrismaRead("dump", "character", "findMany", {
      orderBy: {
        character_id: "asc",
      },
      select: {
        name: true,
        image_path: true,
        slug: true,
      },
    }),
  ]);

  selectCostumes.sort(
    (a, b) => -b.character.name.localeCompare(a.character.name),
  );

  const props = JSON.parse(
    JSON.stringify({
      costumes,
      selectCostumes,
      selectCharacters,
    }),
  );

  return <CostumesStoriesPage {...props} />;
}
