import LostArchivesStoriesPage from "./LostArchivesStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";

export default async function Page() {
  const lostArchives = await cachedPrismaRead(
    "dump",
    "lost_archive",
    "findMany",
  );

  console.log(lostArchives);

  const props = JSON.parse(
    JSON.stringify({
      lostArchives,
    }),
  );

  return <LostArchivesStoriesPage {...props} />;
}
