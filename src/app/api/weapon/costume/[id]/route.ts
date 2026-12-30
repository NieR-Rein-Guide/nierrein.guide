import prisma from "@libs/prisma";
import { cachedPrismaRead } from "@libs/cached-prisma";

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

    const link = await prisma.nrg.costumes_link.findFirst({
      where: {
        weapon_id: Number(id),
      },
    });

    const costume = await cachedPrismaRead("dump", "costume", "findUnique", {
      where: {
        costume_id: link.costume_id,
      },
      include: {
        character: true,
        costume_ability_link: {
          where: {
            OR: [
              {
                ability_level: 4,
                AND: {
                  ability_slot: {
                    lte: 2,
                  },
                },
              },
              {
                ability_level: 1,
                AND: {
                  ability_slot: {
                    equals: 3,
                  },
                },
              },
            ],
          },
          orderBy: {
            ability_slot: "asc",
          },
          include: {
            costume_ability: true,
          },
        },
        costume_skill_link: {
          where: {
            skill_level: 15,
          },
          include: {
            costume_skill: true,
          },
        },
        costume_stat: {
          orderBy: {
            level: "asc",
          },
        },
      },
    });

    return Response.json(costume, { status: 200 });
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
