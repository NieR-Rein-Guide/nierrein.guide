import TierlistsRoute from "../../TierlistsRoute";
import type { TierlistsSearchParams } from "../../data";

export const instant = false;

interface PvpTierlistPageProps {
  params: Promise<{ slug: string }>;
  searchParams: TierlistsSearchParams;
}

export default async function Page({
  params,
  searchParams,
}: PvpTierlistPageProps) {
  const { slug } = await params;
  return (
    <TierlistsRoute searchParams={searchParams} defaultTab={1} pvpSlug={slug} />
  );
}
