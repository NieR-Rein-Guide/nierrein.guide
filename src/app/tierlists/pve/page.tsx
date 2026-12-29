import TierlistsRoute from "../TierlistsRoute";
import type { TierlistsSearchParams } from "../data";

export const instant = false;

export default function Page({
  searchParams,
}: {
  searchParams: TierlistsSearchParams;
}) {
  return <TierlistsRoute searchParams={searchParams} defaultTab={0} />;
}
