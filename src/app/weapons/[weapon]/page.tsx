import { notFound } from "next/navigation";
import Weapon from "@components/pages/weapon";
import alterWeaponToAddCostume from "@utils/alterWeaponToAddCostume";
import { env } from "../../../env";
import { cachedAxiosGetData } from "@libs/cached-axios";
import { add, sub } from "date-fns";
import { objectToURLSearchParams } from "@studiometa/js-toolkit/utils";
import { GLOBAL_RELEASE_DATE } from "@config/constants";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

interface WeaponPageProps {
  params: Promise<{ weapon: string }>;
}

export default async function Page({ params }: WeaponPageProps) {
  const { weapon: weaponSlug } = await params;
  const tempWeapon = await cachedPrismaRead("dump", "weapon", "findFirst", {
    select: {
      evolution_group_id: true,
    },
    where: {
      slug: weaponSlug,
    },
  });

  if (!tempWeapon) notFound();

  const selectedWeapon = await cachedPrismaRead("dump", "weapon", "findMany", {
    orderBy: {
      weapon_id: "asc",
    },
    where: {
      evolution_group_id: tempWeapon.evolution_group_id,
    },
    include: {
      weapon_stat: {
        orderBy: {
          level: "asc",
        },
      },
      weapon_ability_link: {
        orderBy: {
          ability_level: "asc",
        },
        include: {
          weapon_ability: true,
        },
      },
      weapon_skill_link: {
        orderBy: {
          skill_level: "asc",
        },
        include: {
          weapon_skill: true,
        },
      },
      weapon_story_link: {
        include: {
          weapon_story: true,
        },
      },
    },
  });

  await alterWeaponToAddCostume(selectedWeapon[selectedWeapon.length - 1]);

  let events = [];
  const lastWeapon = selectedWeapon[selectedWeapon.length - 1];

  if (
    lastWeapon.release_time > GLOBAL_RELEASE_DATE &&
    !lastWeapon.is_ex_weapon &&
    !lastWeapon.is_rd_weapon &&
    !lastWeapon.is_subjugation_weapon
  ) {
    const releaseTimeGte = sub(lastWeapon.release_time, { hours: 8 });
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
    events = data.data;
  }

  const props = JSON.parse(JSON.stringify({ selectedWeapon, events }));
  return <Weapon weapon={props.selectedWeapon} events={props.events} />;
}

export async function generateStaticParams() {
  const [weapons, exWeapons] = await Promise.all([
    cachedPrismaRead("dump", "weapon", "findMany", {
      select: {
        slug: true,
      },
      where: {
        evolution_order: 2,
        is_ex_weapon: false,
      },
      distinct: "evolution_group_id",
    }),
    cachedPrismaRead("dump", "weapon", "findMany", {
      select: {
        slug: true,
      },
      where: {
        evolution_order: 11,
        is_ex_weapon: true,
      },
      distinct: "evolution_group_id",
    }),
  ]);

  const params = [...weapons, ...exWeapons]
    .filter((weapon) => weapon.slug)
    .map((weapon) => ({ weapon: weapon.slug }));

  return params.length ? params : [{ weapon: "__placeholder__" }];
}
