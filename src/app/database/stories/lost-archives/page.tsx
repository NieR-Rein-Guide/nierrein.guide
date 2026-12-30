import LostArchivesStoriesPage from "./LostArchivesStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Page({ searchParams }: PageProps) {
  const query = await searchParams;
  const archiveId = Number(query.archive);

  const lostArchives = await cachedPrismaRead(
    "dump",
    "lost_archive",
    "findMany",
  );

  const props = JSON.parse(
    JSON.stringify({
      lostArchives,
      initialArchiveId: Number.isInteger(archiveId) ? archiveId : null,
    }),
  );

  return <LostArchivesStoriesPage {...props} />;
}
