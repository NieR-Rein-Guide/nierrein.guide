import LoadoutPage from "./LoadoutPage";
import { notFound } from "next/navigation";
import type { loadout_slots } from "@generated/prisma-nrg/client";
import { cachedPrismaRead } from "@libs/cached-prisma";

export const instant = false;

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const loadout = await cachedPrismaRead("nrg", "loadouts", "findFirst", {
    where: {
      slug,
    },
    include: {
      loadout_slots: {
        orderBy: {
          slot_position: "asc",
        },
      },
    },
  });

  if (!loadout) {
    notFound();
  }

  /**
   * Populate slots
   */
  const slotFetches = loadout.loadout_slots.map((slot) => getSlotData(slot));
  const slots = await Promise.all(slotFetches);

  const props = JSON.parse(
    JSON.stringify({
      loadout,
      slots,
    }),
  );

  return <LoadoutPage {...props} />;
}

async function getSlotData(slot: loadout_slots) {
  const [costume, companion, debris] = await Promise.all([
    /**
     * Get costume
     */
    slot.costume_id
      ? cachedPrismaRead("dump", "costume", "findFirst", {
          where: {
            costume_id: slot.costume_id,
          },
          include: {
            character: true,
          },
        })
      : null,

    /**
     * Get companion
     */
    slot.companion_id
      ? cachedPrismaRead("dump", "companion", "findFirst", {
          where: {
            companion_id: slot.companion_id,
          },
        })
      : null,

    /**
     * Get debris
     */
    slot.debris_id
      ? cachedPrismaRead("dump", "debris", "findFirst", {
          where: {
            debris_id: slot.debris_id,
          },
        })
      : null,
  ]);

  /**
   * Get weapons
   */
  const weaponsIds = [
    slot.weapon_1_id,
    slot.weapon_2_id,
    slot.weapon_3_id,
  ].filter(Boolean);

  const weapons = await Promise.all(
    weaponsIds.map((id) =>
      cachedPrismaRead("dump", "weapon", "findFirst", {
        where: {
          weapon_id: id,
        },
      }),
    ),
  );

  /**
   * Get memoirs
   */
  const memoirsIds = [
    slot.memoir_1_id,
    slot.memoir_2_id,
    slot.memoir_3_id,
  ].filter(Boolean);

  const memoirs = await Promise.all(
    memoirsIds.map((id) =>
      cachedPrismaRead("dump", "memoir", "findFirst", {
        where: {
          memoir_id: id,
        },
      }),
    ),
  );

  const fillWeapons = new Array(3 - weapons.length).fill(null);
  const formattedWeapons = [...weapons, ...fillWeapons];

  const fillMemoirs = new Array(3 - memoirs.length).fill(null);
  const formattedMemoirs = [...memoirs, ...fillMemoirs];

  return {
    costume,
    weapons: formattedWeapons,
    companion,
    debris,
    memoirs: formattedMemoirs,
  };
}
