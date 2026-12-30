import EventsPage from "./EventsPage";
import { getAllEvents } from "@models/event";
import { eventsTypes } from "@utils/eventsTypes";
import type { Event } from "@models/types";
export const instant = false;

export default async function Page() {
  const events = await getAllEvents({});
  const groups: Record<string, { events: Event[]; label: string }> = {};

  for (const [type, value] of Object.entries(eventsTypes)) {
    groups[type] = {
      events: events.filter((event) => event.attributes.type === type),
      label: value.label,
    };
  }

  const props = { events, groups };

  return <EventsPage {...props} />;
}
