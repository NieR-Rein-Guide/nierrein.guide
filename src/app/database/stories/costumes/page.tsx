import CostumesStoriesPage from "./CostumesStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";

export const instant = false;

export default async function Page() {
  const costumes = await cachedPrismaRead("dump", "costume", "findMany", {
    orderBy: {
      release_time: "desc",
    },
    include: {
      character: true,
    },
  });

  const props = JSON.parse(JSON.stringify({ costumes }));

  return <CostumesStoriesPage {...props} />;
}
