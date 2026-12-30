import RemnantsStoriesPage from "./RemnantsStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const remnants = await cachedPrismaRead("dump", "remnant", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      remnants,
    }),
  );

  return <RemnantsStoriesPage {...props} />;
}
