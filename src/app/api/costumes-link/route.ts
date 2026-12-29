import prisma from "@libs/prisma";

export interface CostumeLink {
  costume_id?: number;
  weapon_id?: number;
  events?: string[];
  is_limited?: boolean;
  is_collab?: boolean;
  is_story?: boolean;
  is_ex?: boolean;
  chapter?: number;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const costumes: CostumeLink[] = body.costumes;

    if (!costumes && costumes?.length === 0) {
      return Response.json(
        {
          error: "Missing data.",
        },
        { status: 400 },
      );
    }

    for (const costume of costumes) {
      await prisma.nrg.costumes_link.upsert({
        where: {
          costume_id: costume.costume_id,
        },
        create: {
          costume_id: costume.costume_id,
          weapon_id: costume.weapon_id,
          events: costume.events.map((id) => Number(id)),
          is_limited: costume.is_limited,
          is_collab: costume.is_collab,
          is_story: costume.is_story,
          is_ex: costume.is_ex,
          chapter: costume.chapter,
        },
        update: {
          weapon_id: costume.weapon_id,
          events: costume.events.map((id) => Number(id)),
          is_limited: costume.is_limited,
          is_collab: costume.is_collab,
          is_story: costume.is_story,
          is_ex: costume.is_ex,
          chapter: costume.chapter,
        },
      });
    }

    return Response.json(
      {
        message: "Success",
      },
      { status: 200 },
    );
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
