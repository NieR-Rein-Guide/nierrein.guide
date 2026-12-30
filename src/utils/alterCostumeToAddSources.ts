import prisma from "@libs/prisma";
import { getEventById, getEventsByIds } from "@models/event";
import type { costumes_link } from "@generated/prisma-nrg/client";
import { Prisma } from "@generated/prisma-dump/client";

export default async function alterCostumeToAddSources(
  costume,
  link?: costumes_link | null
) {
  const costumeLink =
    link === undefined
      ? await prisma.nrg.costumes_link.findUnique({
          where: {
            costume_id: costume.costume_id,
          },
        })
      : link;

  const linkedEvents = costumeLink?.events as Prisma.JsonArray;

  if (!costumeLink || linkedEvents?.length === 0) {
    costume.sources = [];
    return;
  }

  const sources = await Promise.all(
    linkedEvents.map((id: number) => getEventById(id))
  );

  costume.sources = sources;
}

/**
 * Batch variant: attaches sources to many costumes with 1 Strapi query total
 * instead of N per costume. Expects costume.link to already be set.
 * Mutates the costumes array in place.
 */
export async function batchAlterCostumesToAddSources(costumes: any[]) {
  if (costumes.length === 0) return;

  // Collect all unique event IDs across all costumes
  const allEventIds = new Set<number>();
  for (const costume of costumes) {
    const linkedEvents = costume.link?.events as Prisma.JsonArray | undefined;
    if (linkedEvents && Array.isArray(linkedEvents)) {
      for (const id of linkedEvents) {
        if (typeof id === "number") allEventIds.add(id);
      }
    }
  }

  if (allEventIds.size === 0) {
    for (const costume of costumes) {
      costume.sources = [];
    }
    return;
  }

  const events = await getEventsByIds([...allEventIds]);
  const eventMap = new Map(events.map((e: any) => [e.id, e]));

  for (const costume of costumes) {
    const linkedEvents = costume.link?.events as Prisma.JsonArray | undefined;
    if (!costume.link || !linkedEvents || linkedEvents.length === 0) {
      costume.sources = [];
      continue;
    }
    costume.sources = linkedEvents
      .map((id: number) => eventMap.get(id))
      .filter(Boolean);
  }
}
