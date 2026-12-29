import { cachedPrismaRead } from "@libs/cached-prisma";

const ALLOW = "GET";

function methodNotAllowed(): Response {
  return Response.json(
    { message: "Method Not Allowed" },
    { status: 405, headers: { Allow: ALLOW } },
  );
}

export async function GET() {
  try {
    const weapons = await cachedPrismaRead("dump", "weapon", "findMany", {
      orderBy: {
        weapon_id: "asc",
      },
      where: {
        OR: [
          {
            evolution_order: 2,
            is_ex_weapon: false,
          },
          {
            evolution_order: 11,
            is_ex_weapon: true,
          },
        ],
      },
      distinct: "evolution_group_id",
      include: {
        weapon_stat: {
          orderBy: {
            level: "asc",
          },
        },
        weapon_ability_link: {
          where: {
            OR: [
              {
                slot_number: 4,
              },
              {
                ability_level: 15,
              },
            ],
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
        weapon_story_link: {
          include: {
            weapon_story: true,
          },
        },
      },
    });

    return Response.json(weapons, { status: 200 });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST() {
  return methodNotAllowed();
}

export async function PUT() {
  return methodNotAllowed();
}

export async function PATCH() {
  return methodNotAllowed();
}

export async function DELETE() {
  return methodNotAllowed();
}

export async function HEAD() {
  return methodNotAllowed();
}

export async function OPTIONS() {
  return methodNotAllowed();
}
