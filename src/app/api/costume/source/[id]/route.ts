import prisma from "@libs/prisma";
import { getEventById } from "@models/event";
import { Prisma } from "@generated/prisma-nrg/client";

export interface CostumeLink {
  costume_id?: number;
  weapon_id?: number;
}

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(request: Request, context: Context) {
  const { id } = await context.params;

  try {
    if (!id) {
      return Response.json(
        {
          error: "Missing id.",
        },
        { status: 400 },
      );
    }

    const link = await prisma.nrg.costumes_link.findUnique({
      where: {
        costume_id: Number(id),
      },
    });

    const linkedEvents = link?.events as Prisma.JsonArray;

    if (!link || linkedEvents?.length === 0) {
      return Response.json([], { status: 200 });
    }

    const sources = await Promise.all(
      linkedEvents.map((id: number) => getEventById(id)),
    );

    return Response.json(sources, { status: 200 });
  } catch (error) {
    console.error(error);
    return Response.json(
      {
        error: error.message,
      },
      { status: 500 },
    );
  }
}
