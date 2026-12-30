"use client";

import { useSearchParams } from "next/navigation";
import { useRegionSWR } from "@hooks/useRegionSWR";
import Layout from "@components/Layout";
import LoadingState from "@components/LoadingState";
import ErrorState from "@components/ErrorState";
import TierlistsTabs, {
  type TierlistsTabsProps,
} from "@components/tierlists/TierlistsTabs";
import type { JSX } from "react";

type TierlistsPageData = Omit<
  TierlistsTabsProps,
  "defaultTab" | "defaultPvpTab"
>;

interface TierlistsPageClientProps {
  defaultTab: number;
  pvpSlug?: string;
}

const FILTER_PARAMS = ["attribute", "type", "from", "sortBy"] as const;

export default function TierlistsPageClient({
  defaultTab,
  pvpSlug,
}: TierlistsPageClientProps): JSX.Element {
  const searchParams = useSearchParams();

  const query = new URLSearchParams();
  for (const param of FILTER_PARAMS) {
    const value = searchParams.get(param);
    if (value) query.set(param, value);
  }
  const url =
    query.size > 0 ? `/api/tierlists-page?${query.toString()}` : "/api/tierlists-page";

  const { data, error, isLoading, mutate } = useRegionSWR<TierlistsPageData>(
    url,
    { keepPreviousData: true },
  );

  if (isLoading) {
    return (
      <Layout>
        <LoadingState message="Loading tierlists..." />
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout>
        <ErrorState
          error={error}
          onRetry={() => mutate()}
          message="Failed to load tierlists."
        />
      </Layout>
    );
  }

  const defaultPvpTab = pvpSlug
    ? Math.max(
        0,
        data.pvp.findIndex((tierlist) => tierlist.tierlist.slug === pvpSlug),
      )
    : 0;

  return (
    <TierlistsTabs
      characters={data.characters}
      defaultTab={defaultTab}
      defaultPvpTab={defaultPvpTab}
      pve={data.pve}
      pvp={data.pvp}
      tierlists={data.tierlists}
    />
  );
}
