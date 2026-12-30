import LoadoutsPage from "./LoadoutsPage";
import { cachedPrismaRead } from "@libs/cached-prisma";

export const instant = false;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const query = await searchParams;

  const where = {};
  let orderBy = {};

  /**
   * Filters
   */
  if (query.attribute) {
    if (query.attribute !== "all") {
      where["attribute"] = query.attribute;
    }
  }

  if (query.type !== "all") {
    where["type"] = query.type;
  }

  /**
   * Order by
   */

  if (query.sortBy) {
    orderBy = {
      [query.sortBy as string]: "desc",
    };
  } else {
    orderBy = {
      votes: "desc",
    };
  }

  const loadouts = await cachedPrismaRead("nrg", "loadouts", "findMany", {
    where,
    orderBy,
  });

  const props = JSON.parse(
    JSON.stringify({
      loadouts,
    }),
  );

  return <LoadoutsPage {...props} />;
}
