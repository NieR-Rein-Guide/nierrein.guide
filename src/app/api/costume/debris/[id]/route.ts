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

    const costume = await cachedPrismaRead("dump", "costume", "findUnique", {
      where: {
        costume_id: Number(id),
      },
      include: {
        debris: true,
      },
    });

    return Response.json(costume.debris, { status: 200 });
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
