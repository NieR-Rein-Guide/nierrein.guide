import { getTiers } from "@models/tiers";
import { FEATURED_TIERLISTS } from "@config/constants";
import { cachedPrismaRead } from "@libs/cached-prisma";

export interface TierlistsQuery {
  attribute?: string;
  type?: string;
  from?: string;
  sortBy?: string;
}

export async function getTierlistsPageData(
  query: TierlistsQuery,
  region?: "GLOBAL" | "JP",
) {
  const [{ pve, pvp }, characters] = await Promise.all([
    getTiers(region),
    cachedPrismaRead("dump", "character", "findMany", {}, false, region),
  ]);

  const where = {
    updated_at: {
      gte: undefined,
    },
  };
  let orderBy = {};

  if (query.attribute && query.attribute !== "all") {
    where["attribute"] = query.attribute;
  }
  if (query.type !== "all") {
    where["type"] = query.type;
  }
  if (query.from) {
    where.updated_at.gte = query.from;
  }

  where["tierlist_id"] = {
    notIn: [...FEATURED_TIERLISTS.pve, ...FEATURED_TIERLISTS.pvp],
  };
  where["is_unlisted"] = false;

  if (query.sortBy) {
    orderBy = {
      [query.sortBy as string]: "desc",
    };
  } else {
    orderBy = {
      votes: "desc",
    };
  }

  const tierlists = await cachedPrismaRead("nrg", "tierlists", "findMany", {
    orderBy,
    where,
  });

  return { characters, pve, pvp, tierlists };
}
