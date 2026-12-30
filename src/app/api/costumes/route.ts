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
    const costumes = await cachedPrismaRead("dump", "costume", "findMany", {
      orderBy: {
        character_id: "asc",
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
            awakening_step: "asc",
          },
        },
        emblem: true,
        costume_karma_slot: true,
        debris: true,
      },
    });

    return Response.json(costumes, { status: 200 });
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
