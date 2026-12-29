import prisma from "@libs/prisma";
import { getEventById } from "@models/event";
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
