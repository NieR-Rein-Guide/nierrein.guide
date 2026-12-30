import EventsStoriesPage from "./EventsStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Page({ searchParams }: PageProps) {
  const query = await searchParams;
  const eventId = Number(query.event);

  const events = await cachedPrismaRead("dump", "event", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      events,
      initialEventId: Number.isInteger(eventId) ? eventId : null,
    }),
  );

  return <EventsStoriesPage {...props} />;
}
