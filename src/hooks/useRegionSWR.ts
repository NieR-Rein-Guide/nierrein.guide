"use client";

import useSWR, { type SWRConfiguration, type SWRResponse } from "swr";
import { useSettingsStore } from "@store/settings";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
  }
  return res.json();
};

/**
 * SWR hook that automatically refetches when the region changes.
 * The region is included in the fetch URL as a query param, which:
 * 1. Changes the SWR cache key → triggers automatic refetch on region change
 * 2. Allows the CDN to cache Global and JP responses separately
 * 3. Lets the API route know which database to query
 */
export function useRegionSWR<T = unknown>(
  url: string,
  config?: SWRConfiguration,
): SWRResponse<T> {
  const region = useSettingsStore((s) => s.region);
  const regionParam = region === "JP" ? "JP" : "GLOBAL";
  const separator = url.includes("?") ? "&" : "?";
  const urlWithRegion = `${url}${separator}region=${regionParam}`;

  return useSWR<T>(urlWithRegion, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    ...config,
  });
}
