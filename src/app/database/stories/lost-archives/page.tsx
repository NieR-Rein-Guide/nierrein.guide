import LostArchivesStoriesPage from "./LostArchivesStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const lostArchives = await cachedPrismaRead(
    "dump",
    "lost_archive",
    "findMany",
  );

  const props = JSON.parse(
    JSON.stringify({
      lostArchives,
    }),
  );

  return <LostArchivesStoriesPage {...props} />;
}
