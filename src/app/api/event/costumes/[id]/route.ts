import prisma from "@libs/prisma";
import { cachedPrismaRead } from "@libs/cached-prisma";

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

    const linked = await prisma.nrg.costumes_link.findMany({
      where: {
        events: {
          array_contains: [Number(id)],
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

    return Response.json(costumes, { status: 200 });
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
