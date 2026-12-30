import EventsStoriesPage from "./EventsStoriesPage";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const events = await cachedPrismaRead("dump", "event", "findMany");

  const props = JSON.parse(
    JSON.stringify({
      events,
    }),
  );

  return <EventsStoriesPage {...props} />;
}
