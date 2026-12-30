import HomePage from "./HomePage";
import { getAllEvents } from "@models/event";
import { batchAlterCostumesToAddWeapons } from "@utils/alterCostumeToAddWeapon";
import { batchAlterWeaponsToAddCostumes } from "@utils/alterWeaponToAddCostume";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  let props = {};

  try {
    const [events, recentCostumes, notificationsData, loadouts, recentWeapons] =
      await Promise.all([
        getAllEvents({}),
        cachedPrismaRead("dump", "costume", "findMany", {
          orderBy: {
            release_time: "desc",
          },
          include: {
            character: true,
            emblem: true,
          },
          take: 6,
        }),
        cachedPrismaRead("nrg", "notification", "findMany", {
          take: 20,
          orderBy: {
            release_time: { sort: "desc", nulls: "last" },
          },
        }),
        cachedPrismaRead("nrg", "loadouts", "findMany", {
          take: 6,
          orderBy: {
            votes: "desc",
          },
        }),
        cachedPrismaRead("dump", "weapon", "findMany", {
          take: 6,
          orderBy: {
            release_time: "desc",
          },
          where: {
            evolution_order: 2,
          },
          distinct: "evolution_group_id",
        }),
      ]);

    await Promise.all([
      batchAlterCostumesToAddWeapons(recentCostumes),
      batchAlterWeaponsToAddCostumes(recentWeapons),
    ]);

    const notifications = notificationsData.map((notification) => ({
      ...notification,
      body: notification.body?.replaceAll(
        "/images/",
        "https://web.app.nierreincarnation.com/images/",
      ),
    }));

    if (notifications.length === 0 || recentCostumes.length === 0) {
      throw new Error("Database is empty.");
    }

    props = {
      events,
      recentCostumes,
      notifications,
      recentWeapons,
      loadouts,
    };
  } catch {
    // Render with empty props so the page still loads on failure.
  }

  return <HomePage {...props} />;
}
