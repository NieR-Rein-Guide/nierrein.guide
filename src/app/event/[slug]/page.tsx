import EventPage from "./EventPage";
import { getAllEvents, getEventBySlug } from "@models/event";
import prisma from "@libs/prisma";
import { notFound } from "next/navigation";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export async function generateStaticParams() {
  const events = await getAllEvents({});

  const params = events.map((event) => ({
    slug: event.attributes.slug,
  }));

  return params.length ? params : [{ slug: "__placeholder__" }];
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const linked = await prisma.nrg.costumes_link.findMany({
    where: {
      events: {
        array_contains: [Number(event.id)],
      },
    },
  });

  const costumes = await cachedPrismaRead("dump", "costume", "findMany", {
    where: {
      costume_id: {
        in: linked.map((link) => link.costume_id),
      },
    },
    include: {
      character: true,
    },
  });

  const props = JSON.parse(JSON.stringify({ event, costumes }));

  return <EventPage {...props} />;
}
