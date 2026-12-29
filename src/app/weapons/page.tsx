import WeaponsPageRedesigned from "@components/weapons/WeaponsPageRedesigned";
import { getAllWeapons } from "@models/weapon";
import { cachedPrismaRead } from "@libs/cached-prisma";
export const instant = false;

export default async function Page() {
  const [{ weapons, abilitiesLookup }, characters] = await Promise.all([
    getAllWeapons(),
    cachedPrismaRead("dump", "character", "findMany", {}),
  ]);
  const props = { weapons, abilitiesLookup, characters };

  return <WeaponsPageRedesigned {...props} />;
}
