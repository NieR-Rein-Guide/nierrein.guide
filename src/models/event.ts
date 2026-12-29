import { cachedAxiosGetData } from "@libs/cached-axios";
import { env } from "../env";
import { Event } from "./types";

async function getAllEvents({
  includesDraft = false,
}: {
  includesDraft?: boolean;
}): Promise<Event[]> {
  // Only fetch fields actually used by the client — avoids populate=* overhead
  const fields = [
    "title",
    "start_date",
    "end_date",
    "slug",
    "type",
    "gems",
    "content",
  ]
    .map((f, i) => `fields[${i}]=${f}`)
    .join("&");

  const data = await cachedAxiosGetData(
    `${
      env.NEXT_PUBLIC_STRAPI_REST_API_ENDPOINT
    }/events?sort[0]=start_date:desc&${fields}&populate[image][fields][0]=url&populate[image][fields][1]=formats&populate[image][fields][2]=width&populate[image][fields][3]=height${
      includesDraft ? "&publicationState=preview" : ""
    }`,
  );

  const events: Event[] = data.data;

  return events;
}

async function getEventBySlug(slug: string): Promise<Event> {
  const data = await cachedAxiosGetData(
    `${env.NEXT_PUBLIC_STRAPI_REST_API_ENDPOINT}/events?filters[slug][$eqi]=${slug}&populate[image][fields][0]=url&populate[image][fields][1]=formats&populate[image][fields][2]=width&populate[image][fields][3]=height`,
  );

  const event = data.data?.[0];

  return event;
}

async function getEventById(id: number): Promise<Event> {
  const data = await cachedAxiosGetData(
    `${env.NEXT_PUBLIC_STRAPI_REST_API_ENDPOINT}/events/${id}?populate[image][fields][0]=url&populate[image][fields][1]=formats&populate[image][fields][2]=width&populate[image][fields][3]=height`,
  );

  const event = data.data;

  return event;
}

async function getEventsByIds(ids: number[]): Promise<Event[]> {
  if (ids.length === 0) return [];

  const filters = ids
    .map((id, i) => `filters[id][$in][${i}]=${id}`)
    .join("&");

  const data = await cachedAxiosGetData(
    `${env.NEXT_PUBLIC_STRAPI_REST_API_ENDPOINT}/events?${filters}&populate[image][fields][0]=url&populate[image][fields][1]=formats&populate[image][fields][2]=width&populate[image][fields][3]=height`,
  );

  const events: Event[] = data.data;

  return events;
}

export { getAllEvents, getEventById, getEventBySlug, getEventsByIds };
