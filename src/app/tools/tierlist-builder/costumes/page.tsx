import TierlistBuilderCostumesPage from "./TierlistBuilderCostumesPage";
import { getAllCostumes } from "@models/costume";
export const instant = false;

export default async function Page() {
  const { costumes } = await getAllCostumes({
    orderBy: { costume_id: "desc" },
  });

  const props = JSON.parse(
    JSON.stringify({
      costumes,
    }),
  );

  return <TierlistBuilderCostumesPage {...props} />;
}
