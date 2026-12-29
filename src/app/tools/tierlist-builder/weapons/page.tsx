import TierlistBuilderWeaponsPage from "./TierlistBuilderWeaponsPage";
import { getAllWeapons } from "@models/weapon";
export const instant = false;

export default async function Page() {
  const { weapons } = await getAllWeapons();

  const props = JSON.parse(
    JSON.stringify({
      weapons,
    }),
  );

  return <TierlistBuilderWeaponsPage {...props} />;
}
