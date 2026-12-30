import type { NextRequest } from "next/server";
import prisma from "@libs/prisma";
import { cachedPrismaRead } from "@libs/cached-prisma";
import { resolveRegionFromRequest } from "@libs/region-request";

type Context = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, context: Context) {
  const { id } = await context.params;
  const region = resolveRegionFromRequest(request);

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
      select: {
        costume_id: true,
        slug: true,
        title: true,
        image_path_base: true,
        rarity: true,
        weapon_type: true,
        is_ex_costume: true,
        character: {
          select: {
            character_id: true,
            slug: true,
            name: true,
            image_path: true,
          },
        },
      },
    }, false, region);

    return Response.json(costumes, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    console.error(error);
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
