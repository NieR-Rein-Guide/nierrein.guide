import CompanionsStoriesPage from "./CompanionsStoriesPage";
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

  const where = {};

  if (query.companion_id) {
    where["companion_id"] = Number(query.companion_id);
  }

  const companions = await cachedPrismaRead("dump", "companion", "findMany", {
    where,
    orderBy: {
      release_time: "desc",
    },
  });

  const allCompanions = await cachedPrismaRead("dump", "companion", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      companions,
      allCompanions,
    }),
  );

  return <CompanionsStoriesPage {...props} />;
}
