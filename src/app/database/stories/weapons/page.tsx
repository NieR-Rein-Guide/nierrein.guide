import WeaponsStoriesPage from "./WeaponsStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";

export const instant = false;

export default async function Page() {
  const weapons = await cachedPrismaRead("dump", "weapon", "findMany", {
    where: {
      evolution_order: 1,
    },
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

  const props = JSON.parse(JSON.stringify({ weapons }));

  return <WeaponsStoriesPage {...props} />;
}
