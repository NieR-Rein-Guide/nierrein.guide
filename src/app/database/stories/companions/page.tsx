import CompanionsStoriesPage from "./CompanionsStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";

export const instant = false;

export default async function Page() {
  const companions = await cachedPrismaRead("dump", "companion", "findMany", {
    orderBy: {
      release_time: "desc",
    },
  });

  const props = JSON.parse(JSON.stringify({ companions }));

  return <CompanionsStoriesPage {...props} />;
}
