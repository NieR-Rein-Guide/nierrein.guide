import { GLOBAL_RELEASE_DATE } from "@config/constants";
import { add, sub } from "date-fns";
import { objectToURLSearchParams } from "@studiometa/js-toolkit/utils";
import { cachedAxiosGetData } from "@libs/cached-axios";
import { env } from "../../../../../env";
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

    const weapon = await cachedPrismaRead("dump", "weapon", "findUnique", {
      where: {
        weapon_id: Number(id),
      },
    });

    console.log(weapon);

    let sources = [];

    /**
     * Only weapons released after global release date because we don't want to link events to release stuff
     */
    if (weapon.release_time > GLOBAL_RELEASE_DATE) {
      const releaseTimeGte = sub(weapon.release_time, { hours: 8 });
      const releaseTimeLte = add(releaseTimeGte, { days: 1 });

      const filters = {
        populate: "*",
        filters: {
          start_date: {
            $gte: releaseTimeGte.toISOString(),
            $lte: releaseTimeLte.toISOString(),
          },
        },
      };
      const qs = objectToURLSearchParams(filters, "");

      const data = await cachedAxiosGetData(
        `${env.NEXT_PUBLIC_STRAPI_REST_API_ENDPOINT}/events?${qs}`,
      );

      sources = data.data;
    }

    return Response.json(sources, { status: 200 });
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
