import HomePage from "./HomePage";
import { getAllEvents } from "@models/event";
import alterWeaponToAddCostume from "@utils/alterWeaponToAddCostume";
import alterCostumeToAddWeapon from "@utils/alterCostumeToAddWeapon";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  let props = {};

  try {
    console.time("Homepage props");
    const [events, recentCostumes, notificationsData, loadouts] =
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
        cachedPrismaRead("dump", "notification", "findMany", {
          take: 20,
          orderBy: {
            release_time: "desc",
          },
        }),
        cachedPrismaRead("nrg", "loadouts", "findMany", {
          take: 6,
          orderBy: {
            votes: "desc",
          },
        }),
      ]);

    const recentWeapons = await cachedPrismaRead("dump", "weapon", "findMany", {
      take: 6,
      orderBy: {
        release_time: "desc",
      },
      where: {
        evolution_order: 2,
      },
      distinct: "evolution_group_id",
    });

    for (const costume of recentCostumes) {
      await alterCostumeToAddWeapon(costume);
    }

    for (const weapon of recentWeapons) {
      await alterWeaponToAddCostume(weapon);
    }

    const notifications = notificationsData.map((notification) => ({
      ...notification,
      body: notification.body.replaceAll(
        "/images/",
        "https://web.app.nierreincarnation.com/images/",
      ),
    }));

    if (notifications.length === 0 || recentCostumes.length === 0) {
      throw new Error("Database is empty.");
    }

    console.timeEnd("Homepage props");

    props = JSON.parse(
      JSON.stringify({
        events,
        recentCostumes,
        notifications,
        recentWeapons,
        loadouts,
      }),
    );
  } catch (error) {
    console.log("Homepage: ", error.message);
  }

  return <HomePage {...props} />;
}
