"use client";

import useSWR, {
  mutate as globalMutate,
  type SWRConfiguration,
  type SWRResponse,
} from "swr";
import { useSettingsStore } from "@store/settings";
import {
  getCacheTTL,
  invalidateApiCache,
  readApiCache,
  writeApiCache,
} from "@utils/idb-cache";

export function getRegionSWRKey(url: string, region: string): string {
  const regionParam = region === "JP" ? "JP" : "GLOBAL";
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}region=${regionParam}`;
}

async function fetchFromNetwork(url: string) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch: ${res.status} ${res.statusText}`);
  }
  return res.json();
}

const refreshingKeys = new Set<string>();

function refreshInBackground(url: string): void {
  if (refreshingKeys.has(url)) return;
  refreshingKeys.add(url);
  fetchFromNetwork(url)
    .then((data) => {
      void writeApiCache(url, data);
      globalMutate(url, data, { revalidate: false });
    })
    .catch(() => {})
    .finally(() => refreshingKeys.delete(url));
}

export const regionSWRFetcher = async (url: string) => {
  const cached = await readApiCache(url);

  if (cached) {
    if (Date.now() - cached.timestamp < getCacheTTL(url)) {
      return cached.data;
    }
    refreshInBackground(url);
    return cached.data;
  }

  const data = await fetchFromNetwork(url);
  void writeApiCache(url, data);
  return data;
};

export async function invalidateAndRefetchApiCache(
  prefix: string,
): Promise<void> {
  await invalidateApiCache(prefix);
  await globalMutate(
    (key) => typeof key === "string" && key.startsWith(prefix),
  );
}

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

  return useSWR<T>(getRegionSWRKey(url, region), regionSWRFetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    ...config,
  });
}
