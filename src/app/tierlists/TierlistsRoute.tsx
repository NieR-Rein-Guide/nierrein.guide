import TierlistsTabs from "@components/tierlists/TierlistsTabs";
import {
  getTierlistsPageData,
  type TierlistsSearchParams,
} from "./data";

interface TierlistsRouteProps {
  searchParams: TierlistsSearchParams;
  defaultTab: number;
  pvpSlug?: string;
}

export default async function TierlistsRoute({
  searchParams,
  defaultTab,
  pvpSlug,
}: TierlistsRouteProps) {
  const props = await getTierlistsPageData(
    searchParams,
    defaultTab,
    pvpSlug
  );
  return <TierlistsTabs {...props} />;
}
