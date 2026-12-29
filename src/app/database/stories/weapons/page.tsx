import WeaponsStoriesPage from "./WeaponsStoriesPage";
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
  const where = {
    evolution_order: 1,
  };

  if (Object.keys(query).length === 0) {
    where["release_time"] = {};
    where["release_time"]["gte"] = defaultFromDate;
  }

  /**
   * Filters
   */
  if (query.from && !query.weapon) {
    where["release_time"] = {};
    where["release_time"]["gte"] = query.from;
  }

  if (query.weapon) {
    where["slug"] = query.weapon;
  }

  const weapons = await cachedPrismaRead("dump", "weapon", "findMany", {
    where,
    orderBy: {
      release_time: "desc",
    },
    include: {
      weapon_story_link: {
        include: {
          weapon_story: true,
        },
      },
    },
  });

  /**
   * Select autocomplete
   */

  const [selectWeapons] = await Promise.all([
    cachedPrismaRead("dump", "weapon", "findMany", {
      where: {
        evolution_order: 1,
      },
      orderBy: {
        weapon_id: "asc",
      },
      select: {
        name: true,
        slug: true,
        image_path: true,
      },
    }),
  ]);

  const props = JSON.parse(
    JSON.stringify({
      weapons,
      selectWeapons,
    }),
  );

  return <WeaponsStoriesPage {...props} />;
}
