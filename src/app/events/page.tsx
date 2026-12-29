import EventsPage from "./EventsPage";
import { getAllEvents } from "@models/event";
import { eventsTypes } from "@utils/eventsTypes";

export default async function Page() {
  const events = await getAllEvents({});
  const groups = {};

  for (const [type, value] of Object.entries(eventsTypes)) {
    groups[type] = {
      events: events.filter((event) => event.attributes.type === type),
      label: value.label,
    };
  }

  const props = JSON.parse(JSON.stringify({ events, groups }));

  return <EventsPage {...props} />;
}
