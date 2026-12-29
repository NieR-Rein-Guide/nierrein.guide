import { getTiers } from "@models/tiers";
import { FEATURED_TIERLISTS } from "@config/constants";
import { cachedPrismaRead } from "@libs/cached-prisma";

export type TierlistsSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

export async function getTierlistsPageData(
  searchParams: TierlistsSearchParams,
  defaultTab: number,
  pvpSlug?: string,
) {
  const query = await searchParams;
  const { pve, pvp } = await getTiers();
  const characters = await cachedPrismaRead(
    "dump",
    "character",
    "findMany",
    {},
  );
  const props = {
    characters,
    defaultTab,
    defaultPvpTab: 0,
    pve,
    pvp,
    tierlists: [],
  };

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

  props.tierlists = await cachedPrismaRead("nrg", "tierlists", "findMany", {
    orderBy,
    where,
  });

  if (pvpSlug !== undefined) {
    props.defaultPvpTab = pvp.findIndex(
      (tierlist) => tierlist.tierlist.slug === pvpSlug,
    );
  }

  return JSON.parse(JSON.stringify(props));
}
