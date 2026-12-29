import { cachedPrismaRead } from "@libs/cached-prisma";

export async function GET() {
  try {
    const abilities = await cachedPrismaRead(
      "dump",
      "weapon_ability",
      "findMany",
      {
        where: {
          ability_level: 15,
        },
        orderBy: {
          name: "asc",
        },
        distinct: ["name"],
      },
    );

    return Response.json(abilities, { status: 200 });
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
