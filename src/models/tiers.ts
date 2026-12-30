import prisma from "@libs/prisma";
import { cachedPrismaRead, normalizeCacheValue } from "@libs/cached-prisma";
import tierlistSubjugation from "../data/tierlist_subjugation.json";
import { FEATURED_TIERLISTS } from "@config/constants";
import { tiers, tiers_items } from "@generated/prisma-nrg/client";

async function findTierlist(where, region?: "GLOBAL" | "JP") {
  const tierlist = await prisma.nrg.tierlists.findFirst({
    where,
    select: {
      tierlist_id: true,
      title: true,
      description: true,
      type: true,
      updated_at: true,
      created_at: true,
      slug: true,
      attribute: true,
      votes: true,
      edit_key: true,
      is_unlisted: true,
      tiers: {
        include: {
          tiers_items: true,
        },
      },
    },
  });

  if (!tierlist) return { tierlist: null, items: [] };

  let items = [];
  const ids = tierlist.tiers.flatMap((tier) =>
    tier.tiers_items.map((item) => item.item_id),
  );

  if (tierlist.type === "costumes") {
    items = await cachedPrismaRead("dump", "costume", "findMany", {
      include: {
        character: true,
        costume_stat: {
          take: 1,
          orderBy: {
            level: "desc",
          },
        },
      },
      where: {
        costume_id: {
          in: ids,
        },
      },
    }, false, region);
  }

  if (tierlist.type === "weapons") {
    items = await cachedPrismaRead("dump", "weapon", "findMany", {
      where: {
        weapon_id: {
          in: ids,
        },
      },
      include: {
        weapon_stat: {
          orderBy: {
            level: "desc",
          },
          take: 1,
        },
      },
    }, false, region);
  }

  return { tierlist, items };
}

async function getTierlistCached(where, region?: "GLOBAL" | "JP") {
  // Cache removed — Next.js 16 "use cache" serialization caused
  // RangeError: Maximum call stack size exceeded with Prisma 7 objects.
  // Normalize raw Prisma 7 results to plain objects in a single pass
  // (BigInt -> string, class instances -> toJSON) instead of a
  // JSON.stringify/parse round-trip. Dates stay as Date objects,
  // which the RSC serializer handles natively.
  const result = await findTierlist(where, region);
  return normalizeCacheValue(result) as Awaited<ReturnType<typeof findTierlist>>;
}

export async function getTierlist(where, region?: "GLOBAL" | "JP") {
  return getTierlistCached(where, region);
}

// The builder/edit endpoint must always read current nrg data and edit keys.
export async function getUncachedTierlist(where) {
  return findTierlist(where);
}

async function getTiers(region?: "GLOBAL" | "JP") {
  const pveTierlists = await Promise.all(
    FEATURED_TIERLISTS.pve.map((tierlist_id) =>
      getTierlist(
        {
          tierlist_id,
        },
        region,
      ),
    ),
  );
  const pvpTierlists = await Promise.all(
    FEATURED_TIERLISTS.pvp.map((tierlist_id) =>
      getTierlist(
        {
          tierlist_id,
        },
        region,
      ),
    ),
  );

  /**
   * Legacy tierlist
   * to be deleted
   */
  const subjugationTier = {
    tierlist: {
      version: "legacy",
      title: "Subjugation & Abyss",
      type: "costumes",
      updated_at: tierlistSubjugation.updatedAt,
    },
    version: "legacy",
    title: "Subjugation & Abyss",
    type: "costumes",
    updated_at: tierlistSubjugation.updatedAt,
    tiers: tierlistSubjugation.tiers,
  };

  return {
    tier: subjugationTier,
    pve: pveTierlists,
    pvp: pvpTierlists,
  };
}

export type Tierlist = {
  tierlist: {
    tierlist_id: number;
    title: string;
    description: string;
    type: string;
    updated_at: Date;
    created_at: Date;
    slug: string;
    attribute: string;
    votes: number;
    tiers: (tiers & {
      tiers_items: tiers_items[];
    })[];
  };
  items: any[];
};

export { getTiers };
