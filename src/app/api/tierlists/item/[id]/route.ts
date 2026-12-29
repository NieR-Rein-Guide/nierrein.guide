import { cachedPrismaRead } from "@libs/cached-prisma";

type Context = {
  params: Promise<{ id: string }>;
};

/**
 * The original Pages handler had no method check and ran this logic for
 * every HTTP method, so all methods are exported and share this handler.
 */
async function handler(request: Request, context: Context) {
  const { id } = await context.params;

  try {
    const items = await cachedPrismaRead("nrg", "tiers_items", "findMany", {
      where: {
        item_id: Number(id),
      },
      include: {
        tiers: {
          include: {
            tierslists: true,
          },
        },
      },
    });

    return Response.json(items, { status: 200 });
  } catch (error) {
    console.log(error);
    return Response.json(
      {
        error: "Failed to fetch tierlist item.",
      },
      { status: 500 },
    );
  }
}

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
  handler as HEAD,
  handler as OPTIONS,
};
