import RemnantsStoriesPage from "./RemnantsStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Page({ searchParams }: PageProps) {
  const query = await searchParams;
  const remnantId = Number(query.remnant);

  const remnants = await cachedPrismaRead("dump", "remnant", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      remnants,
      initialRemnantId: Number.isInteger(remnantId) ? remnantId : null,
    }),
  );

  return <RemnantsStoriesPage {...props} />;
}
