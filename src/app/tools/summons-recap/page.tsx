import SummonsRecapPage from "./SummonsRecapPage";
import { getAllCostumes } from "@models/costume";
import { getAllWeapons } from "@models/weapon";
export const instant = false;

export default async function Page() {
  const [costumesData, weaponsData] = await Promise.all([
    getAllCostumes({
      orderBy: {
        release_time: "desc",
      },
    }),
    getAllWeapons(),
  ]);

  const props = JSON.parse(
    JSON.stringify({
      costumes: costumesData.costumes,
      weapons: weaponsData.weapons,
    }),
  );

  return <SummonsRecapPage {...props} />;
}
