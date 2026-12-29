import WeaponsIndex from "./WeaponsIndex";
import { getAllWeapons } from "@models/weapon";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const { weapons, abilitiesLookup } = await getAllWeapons();
  const characters = await cachedPrismaRead(
    "dump",
    "character",
    "findMany",
    {},
  );
  const props = JSON.parse(
    JSON.stringify({ weapons, abilitiesLookup, characters }),
  );

  return <WeaponsIndex {...props} />;
}
