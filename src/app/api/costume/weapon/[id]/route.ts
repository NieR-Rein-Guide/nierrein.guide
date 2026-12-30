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

    const link = await prisma.nrg.costumes_link.findUnique({
      where: {
        costume_id: Number(id),
      },
    });

    const weapon = await cachedPrismaRead("dump", "weapon", "findUnique", {
      where: {
        weapon_id: link.weapon_id,
      },
      include: {
        weapon_stat: {
          orderBy: {
            level: "asc",
          },
        },
        weapon_ability_link: {
          where: {
            ability_level: 15,
          },
          orderBy: {
            slot_number: "asc",
          },
          include: {
            weapon_ability: true,
          },
        },
        weapon_skill_link: {
          where: {
            skill_level: 15,
          },
          orderBy: {
            slot_number: "asc",
          },
          include: {
            weapon_skill: true,
          },
        },
      },
    });

    return Response.json(weapon, { status: 200 });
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
